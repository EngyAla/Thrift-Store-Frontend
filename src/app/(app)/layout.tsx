import { AppNavbar } from "@/components/shared/app-navbar";
import { SessionGate } from "@/components/shared/session-gate";
import { SiteFooter } from "@/components/shared/site-footer";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <AppNavbar />
      <main className="flex-1">
        <SessionGate>{children}</SessionGate>
      </main>
      <SiteFooter />
    </div>
  );
}
