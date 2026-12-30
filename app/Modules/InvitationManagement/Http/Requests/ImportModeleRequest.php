<?php

namespace App\Modules\InvitationManagement\Http\Requests;

use App\Modules\InvitationManagement\Models\ModeleInvitation;
use Illuminate\Foundation\Http\FormRequest;

class ImportModeleRequest extends FormRequest
{
    public function authorize(): bool
    {
        // Réservé à l'administrateur, comme la création d'un modèle.
        return $this->user()?->can('create', ModeleInvitation::class) ?? false;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'archive' => ['required', 'file', 'extensions:zip', 'max:'.config('modeles.archive_max_ko')],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'archive.required' => 'Choisissez une archive ZIP.',
            'archive.uploaded' => 'Envoi impossible : vérifiez upload_max_filesize et post_max_size dans php.ini.',
            'archive.extensions' => 'Le fichier doit être une archive .zip.',
            'archive.max' => 'L’archive dépasse '.intdiv(config('modeles.archive_max_ko'), 1024).' Mo.',
        ];
    }
}
