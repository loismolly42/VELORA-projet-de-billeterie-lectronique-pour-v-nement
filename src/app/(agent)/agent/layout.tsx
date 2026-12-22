import { Suspense } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { ROLES } from "@/lib/permissions";

export default function AgentLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <RoleGuard role={ROLES.agent}>{children}</RoleGuard>
    </Suspense>
  );
}
