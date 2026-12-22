import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions";

export default function OrganizerLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <RoleGuard role={ROLES.organizer}>{children}</RoleGuard>
    </Suspense>
  );
}
