import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useSession } from "@/hooks/use-session";
import { AppLayout } from "@/components/app-layout";
import { PageTransition } from "@/components/page-transition";

export const Route = createFileRoute("/_app")({
  component: AppShell,
});

function AppShell() {
  const { user, loading } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/login" });
    }
  }, [loading, user, navigate]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <div className="animate-pulse text-t2">Loading…</div>
      </div>
    );
  }

  return (
    <AppLayout>
      <PageTransition>
        <Outlet />
      </PageTransition>
    </AppLayout>
  );
}

