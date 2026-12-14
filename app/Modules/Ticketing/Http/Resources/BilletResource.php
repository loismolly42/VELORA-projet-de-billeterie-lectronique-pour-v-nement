<?php

namespace App\Modules\Ticketing\Http\Resources;

use App\Modules\InvitationManagement\Http\Resources\InvitationResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BilletResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'code_unique' => $this->code_unique,
            'qr_code' => $this->qr_code,
            'type_billet' => $this->type_billet,
            'statut' => $this->statut,
            'invitation_id' => $this->invitation_id,
            'invite_id' => $this->invite_id,
            'date_generation' => $this->date_generation,
            'date_utilisation' => $this->date_utilisation,
            'date_expiration' => $this->date_expiration,
            'invitation' => new InvitationResource($this->whenLoaded('invitation')),
            'created_at' => $this->created_at,
            'updated_at' => $this->updated_at,
        ];
    }
}
