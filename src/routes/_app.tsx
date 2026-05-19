import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { AppLayout } from "@/components/app-layout";
import { PageTransition } from "@/components/page-transition";
import { InstallPrompt } from "@/components/install-prompt";

export const Route = createFileRoute("/_app")({
  component: AppShell,
});

function AppShell() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!loading && !user) {
      navigate({ to: "/login" });
    }
  }, [loading, user, navigate]);

  // Check onboarding status once we have a user
  const { data: onboarded } = useQuery({
    queryKey: ["onboarded", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("onboarded_at")
        .eq("id", user!.id)
        .maybeSingle();
      return !!data?.onboarded_at;
    },
  });

  useEffect(() => {
    if (!user || onboarded === undefined) return;
    if (!onboarded && pathname !== "/onboarding") {
      navigate({ to: "/onboarding" });
    }
  }, [user, onboarded, pathname, navigate]);

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <div className="animate-pulse text-t2">Loading…</div>
      </div>
    );
  }

  // Render onboarding without the main app chrome (sidebar/nav) for focus.
  if (pathname === "/onboarding") {
    return (
      <div className="min-h-screen bg-page">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </div>
    );
  }

  return (
    <AppLayout>
      <PageTransition>
        <Outlet />
      </PageTransition>
      <InstallPrompt />
    </AppLayout>
  );
}
