<?php

namespace App\Modules\Commercial\Services;

use App\Modules\Commercial\Models\Pack;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\DB;

class PackService
{
    public function paginate(int $perPage): LengthAwarePaginator
    {
        return Pack::query()->latest()->paginate($perPage);
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function create(array $attributes): Pack
    {
        return Pack::query()->create($attributes)->refresh();
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function update(Pack $pack, array $attributes): Pack
    {
        $pack->update($attributes);

        return $pack->refresh();
    }

    public function delete(Pack $pack): void
    {
        DB::transaction(function () use ($pack): void {
            if (DB::table('modele_pack')->where('pack_id', $pack->id)->exists()) {
                abort(409, 'Impossible de supprimer un pack qui réserve des modèles.');
            }

            if (DB::table('commandes')->where('pack_id', $pack->id)->exists()) {
                abort(409, 'Impossible de supprimer un pack utilisé dans une commande.');
            }

            $pack->delete();
        });
    }
}
