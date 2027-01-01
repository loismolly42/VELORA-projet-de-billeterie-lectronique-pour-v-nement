<?php

namespace App\Modules\Identity\Services;

use App\Models\User;
use App\Modules\AccessManagement\Services\JournalService;
use App\Modules\Identity\Models\Role;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class UserService
{
    public function paginate(int $perPage): LengthAwarePaginator
    {
        return User::query()
            ->with('roles')
            ->latest()
            ->paginate($perPage);
    }

    public function __construct(private readonly JournalService $journal) {}

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): User
    {
        return DB::transaction(function () use ($attributes): User {
            $roleIds = $attributes['role_ids'] ?? [];
            unset($attributes['role_ids']);

            $user = User::create($attributes);

            if ($roleIds !== []) {
                $this->synchroniserRoles($user, $roleIds);
            }

            return $user->refresh();
        });
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(User $user, array $attributes, ?User $auteur = null): User
    {
        // Retenu avant tout changement de rôles.
        $this->journal->auteur();

        return DB::transaction(function () use ($user, $attributes, $auteur): User {
            $roleIds = $attributes['role_ids'] ?? null;
            unset($attributes['role_ids']);

            $this->protegerAdministrateurs($user, $attributes, $roleIds, $auteur);

            $user->update($attributes);

            if ($roleIds !== null) {
                $this->synchroniserRoles($user, $roleIds);
            }

            if (($attributes['statut'] ?? null) !== null && $attributes['statut'] !== 'ACTIF') {
                $user->tokens()->delete();
            }

            return $user->refresh();
        });
    }

    public function delete(User $user): void
    {
        DB::transaction(function () use ($user): void {
            $user = User::query()->lockForUpdate()->findOrFail($user->id);

            if ($this->estLeDernierAdministrateur($user)) {
                abort(409, 'Le dernier administrateur actif ne peut pas être supprimé.');
            }

            $dependents = [
                ['organisations', 'utilisateur_responsable_id'],
                ['commandes', 'utilisateur_id'],
                ['demandes_agents', 'utilisateur_id'],
                ['paiements', 'utilisateur_id'],
            ];

            foreach ($dependents as [$table, $column]) {
                if (DB::table($table)->where($column, $user->id)->exists()) {
                    abort(409, 'Impossible de supprimer un utilisateur ayant des données associées.');
                }
            }

            $user->delete();
        });
    }

    /** @param  list<int|string>  $roleIds */
    private function synchroniserRoles(User $user, array $roleIds): void
    {
        $avant = $user->roles()->pluck('code')->all();
        $changements = $user->roles()->sync($roleIds);

        if ($changements['attached'] === [] && $changements['detached'] === []) {
            return;
        }

        $apres = $user->roles()->pluck('code')->all();
        $this->journal->enregistrer(
            'UTILISATEURS', 'ROLES', 'utilisateur', $user->id,
            'Compte « '.trim($user->prenom.' '.$user->nom).' » : rôles modifiés ('.(implode(', ', $apres) ?: 'aucun').')',
            ['roles' => $avant], ['roles' => $apres],
        );
    }

    /**
     * Refuse de suspendre son propre compte, et de suspendre ou rétrograder le
     * dernier administrateur actif : plus personne ne pourrait administrer.
     *
     * @param  array<string, mixed>  $attributes
     * @param  list<int|string>|null  $roleIds
     */
    private function protegerAdministrateurs(User $user, array $attributes, ?array $roleIds, ?User $auteur): void
    {
        $suspension = isset($attributes['statut']) && $attributes['statut'] !== 'ACTIF';

        abort_if($suspension && $auteur?->is($user), 409, 'Vous ne pouvez pas suspendre votre propre compte.');

        if (! $suspension && $roleIds === null) {
            return;
        }

        $user = User::query()->lockForUpdate()->findOrFail($user->id);

        if ($user->statut !== 'ACTIF' || ! $this->estLeDernierAdministrateur($user)) {
            return;
        }

        $adminId = Role::query()->where('code', 'ADMIN')->value('id');
        $retrait = $roleIds !== null && ! in_array($adminId, array_map(intval(...), $roleIds), true);

        abort_if($suspension || $retrait, 409, 'Le dernier administrateur actif doit rester actif et administrateur.');
    }

    /** À appeler dans une transaction : le rôle est verrouillé pendant le décompte. */
    private function estLeDernierAdministrateur(User $user): bool
    {
        if (! $user->hasRole('ADMIN')) {
            return false;
        }

        $adminRole = Role::query()->where('code', 'ADMIN')->lockForUpdate()->first();

        return $adminRole !== null
            && $adminRole->statut === 'ACTIF'
            && DB::table('role_user')
                ->join('users', 'users.id', '=', 'role_user.user_id')
                ->where('role_user.role_id', $adminRole->id)
                ->where('users.statut', 'ACTIF')
                ->count() <= 1;
    }
}
