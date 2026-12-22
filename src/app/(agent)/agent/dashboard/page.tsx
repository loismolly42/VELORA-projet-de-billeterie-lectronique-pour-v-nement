import { LogoutButton } from "@/features/identity/components/logout-button";

// Page provisoire : sera remplacée par la maquette Stitch de cet espace.
export default function AgentDashboardPage() {
  return (
    <main className="flex flex-1 flex-col items-start gap-gutter-lg p-page-margin">
      <h1 className="font-display text-headline-lg text-pure-white">Espace agent</h1>
      <LogoutButton />
    </main>
  );
}
