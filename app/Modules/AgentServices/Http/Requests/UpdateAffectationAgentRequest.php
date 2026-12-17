\<?php

namespace App\Modules\AgentServices\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAffectationAgentRequest extends FormRequest
{
&#x20;   /\*\*
&#x20;    \* La modification directe des affectations est interdite.
&#x20;    \*/
&#x20;   public function authorize(): bool
&#x20;   {
&#x20;       return false;
&#x20;   }

&#x20;   public function rules(): array
&#x20;   {
&#x20;       return [];
&#x20;   }
}
