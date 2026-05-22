import { createFileRoute, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { AppLayout } from "@/components/app-layout";
import { PageTransition } from "@/components/page-transition";
import { InstallPrompt } from "@/components/install-prompt";

export const Route = createFileRoute("/_app")({
  component: AppShell,
});

// Routes inside /_app that should still render (in a minimal public shell)
// for unauthenticated visitors. Anything else redirects to /login.
const PUBLIC_FRIENDLY_PREFIXES = ["/launchpad", "/communities", "/pricing"];

function isPublicFriendly(pathname: string) {
  return PUBLIC_FRIENDLY_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/"),
  );
}

function AppShell() {
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const publicFriendly = isPublicFriendly(pathname);

  useEffect(() => {
    if (!loading && !user && !publicFriendly) {
      navigate({ to: "/login" });
    }
  }, [loading, user, publicFriendly, navigate]);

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

  // Still hydrating the session
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <div className="animate-pulse text-t2">Loading…</div>
      </div>
    );
  }

  // Unauthed visitor on a public-friendly route — render with a marketing chrome.
  if (!user && publicFriendly) {
    return (
      <div className="min-h-screen bg-page">
        <PublicHeader />
        <PageTransition>
          <Outlet />
        </PageTransition>
        <PublicFooter />
      </div>
    );
  }

  // Unauthed and waiting for the redirect to /login
  if (!user) {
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

function PublicHeader() {
  return (
    <header className="border-b border-g2 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-serif text-3xl text-t1">vaani</Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link to="/about" className="text-sm font-medium text-t2 hover:text-t1">About</Link>
          <Link to="/manifesto" className="text-sm font-medium text-t2 hover:text-t1">Manifesto</Link>
          <Link to="/pricing" className="text-sm font-medium text-t2 hover:text-t1">Pricing</Link>
          <Link to="/launchpad" className="text-sm font-medium text-t2 hover:text-t1">Launch Pad</Link>
          <Link to="/communities" className="text-sm font-medium text-t2 hover:text-t1">Communities</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-full border border-g2 bg-white px-4 py-2 text-sm font-medium text-t1 hover:bg-g1">
            Sign in
          </Link>
          <Link to="/signup" className="rounded-full bg-pu px-4 py-2 text-sm font-semibold text-white shadow-soft hover:bg-pu2">
            Join
          </Link>
        </div>
      </div>
    </header>
  );
}

function PublicFooter() {
  return (
    <footer className="border-t border-g2 py-10 text-sm text-t2">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-5 gap-y-2 px-6">
        <Link to="/about" className="hover:text-t1">About</Link>
        <Link to="/manifesto" className="hover:text-t1">Manifesto</Link>
        <Link to="/community-guidelines" className="hover:text-t1">Community</Link>
        <Link to="/privacy" className="hover:text-t1">Privacy</Link>
        <Link to="/terms" className="hover:text-t1">Terms</Link>
      </div>
      <div className="mt-4 text-center text-xs text-t3">© vaani · Made for Bharat</div>
    </footer>
  );
}
