<?php

namespace App\Modules\AgentServices\Policies;
                                                                                                                                                                                                                        
use App\Models\User;
use App\Modules\AgentServices\Models\JournalScan;
use App\Modules\EventManagement\Services\EventAccessService;

class JournalScanPolicy
{
    public function __construct(private readonly EventAccessService $eventAccess) {}

    public function before(User $user, string $ability): ?bool
    {
        return $user->hasRole('ADMIN') ? true : null;
    }

    public function viewAny(User $user): bool
    {
        return $user->hasRole('ORGANISATEUR') || $user->hasRole('AGENT');
    }

    public function view(User $user, JournalScan $journalScan): bool
    {
        return $this->eventAccess->canView($user, $journalScan->evenement);
    }
}
