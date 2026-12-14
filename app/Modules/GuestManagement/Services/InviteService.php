<?php

namespace App\Modules\GuestManagement\Services;

use App\Models\User;
use App\Modules\EventManagement\Services\EventAccessService;
use App\Modules\GuestManagement\Models\Invite;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class InviteService
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    public function paginate(User $user, int $perPage): LengthAwarePaginator
    {
        return $this->eventAccess
            ->scopeRelatedEvents(
                Invite::query()->with('evenement')->latest(),
                $user,
            )
            ->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Invite
    {
        return Invite::query()->create($attributes)->refresh();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Invite $invite, array $attributes): Invite
    {
        return DB::transaction(function () use ($invite, $attributes): Invite {
            $invite = Invite::query()->lockForUpdate()->findOrFail($invite->id);

            if (
                isset($attributes['evenement_id'])
                && (int) $attributes['evenement_id'] !== (int) $invite->evenement_id
                && $invite->billets()->exists()
            ) {
                abort(409, 'Un invité associé à des billets ne peut pas changer d’événement.');
            }

            $invite->update($attributes);

            return $invite->refresh();
        });
    }

    public function delete(Invite $invite): void
    {
        DB::transaction(function () use ($invite): void {
            if (DB::table('billets')->where('invite_id', $invite->id)->exists()) {
                abort(409, 'Impossible de supprimer un invité qui possède des billets.');
            }

            $invite->delete();
        });
    }
}
