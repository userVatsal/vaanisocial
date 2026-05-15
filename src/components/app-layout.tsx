import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { Home, Users, User as UserIcon, PenSquare, LogOut, Bell, Search, Settings, Rocket, Bot, Sparkles, Bookmark, Menu, X } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { useQuery } from "@tanstack/react-query";
import { Avatar } from "./avatar";
import { ComposerDialog } from "./composer-dialog";

const nav = [
  { to: "/home", label: "Feed", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/communities", label: "Communities", icon: Users },
  { to: "/launchpad", label: "Launch Pad", icon: Rocket },
  { to: "/agents", label: "AI Agents", icon: Bot },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/bookmarks", label: "Bookmarks", icon: Bookmark },
  { to: "/profile", label: "Profile", icon: UserIcon },
  { to: "/pricing", label: "Pricing", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

// Tabs shown in mobile bottom nav (rest live in the "More" sheet)
const MOBILE_PRIMARY: ReadonlyArray<typeof nav[number]["to"]> = [
  "/home",
  "/search",
  "/notifications",
  "/profile",
];

function useMyProfile() {
  const { user } = useSession();
  return useQuery({
    queryKey: ["me", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (!user) return null;
      const { data } = await supabase
        .from("profiles")
        .select("id, username, name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();
      return data;
    },
  });
}

function useUnreadCount() {
  const { user } = useSession();
  return useQuery({
    queryKey: ["notifications-unread", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { count } = await supabase
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("recipient_id", user!.id)
        .is("read_at", null);
      return count ?? 0;
    },
    refetchInterval: 30000,
  });
}

function NavItem({
  to,
  label,
  icon: Icon,
  active,
  badge,
}: { to: string; label: string; icon: typeof Home; active: boolean; badge?: number }) {
  return (
    <Link
      to={to}
      className={`group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] transition-all duration-200 ${
        active
          ? "bg-g1 text-pu font-medium"
          : "text-t1 hover:bg-g1 hover:translate-x-0.5"
      }`}
    >
      <span className="relative">
        <Icon className={`h-5 w-5 transition-transform duration-200 group-hover:scale-110 ${active ? "scale-110" : ""}`} strokeWidth={active ? 2.25 : 1.75} />
        {badge && badge > 0 ? (
          <span className="absolute -right-1.5 -top-1 inline-flex h-4 min-w-[16px] animate-[vaaniScaleIn_0.3s_ease-out] items-center justify-center rounded-full bg-pu px-1 text-[10px] font-medium text-white">
            {badge > 9 ? "9+" : badge}
          </span>
        ) : null}
      </span>
      <span>{label}</span>
    </Link>
  );
}

export function AppLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data: me } = useMyProfile();
  const { data: unread } = useUnreadCount();
  const navigate = useNavigate();
  const [composerOpen, setComposerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const isActive = (to: string) => {
    if (to === "/profile" && me) return pathname === `/profile/${me.username}`;
    return pathname === to || pathname.startsWith(to + "/");
  };

  const profileTo = me ? `/profile/${me.username}` : "/profile";

  return (
    <div className="min-h-screen bg-page text-t1">
      {/* Mobile top header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-g2 bg-white/95 px-4 py-3 backdrop-blur md:hidden">
        <Link to="/home" className="font-serif text-2xl text-t1">vaani</Link>
        <div className="flex items-center gap-1">
          <Link
            to="/notifications"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl text-t1 hover:bg-g1"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            {unread && unread > 0 ? (
              <span className="absolute right-1.5 top-1.5 inline-flex h-4 min-w-[16px] animate-[vaaniScaleIn_0.3s_ease-out] items-center justify-center rounded-full bg-pu px-1 text-[10px] font-medium text-white">
                {unread > 9 ? "9+" : unread}
              </span>
            ) : null}
          </Link>
          <button
            onClick={() => setMoreOpen(true)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-t1 hover:bg-g1"
            aria-label="Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-[1200px] gap-6 px-4 md:px-6">
        {/* Left sidebar */}
        <aside className="sticky top-0 hidden h-screen shrink-0 flex-col justify-between py-6 md:flex md:w-[240px] lg:w-[260px]">
          <div className="space-y-6">
            <Link to="/home" className="block px-4">
              <span className="font-serif text-3xl text-t1">vaani</span>
            </Link>
            <nav className="flex flex-col gap-1">
              {nav.map((item) => {
                const to = item.to === "/profile" ? profileTo : item.to;
                return (
                  <NavItem
                    key={item.label}
                    to={to}
                    label={item.label}
                    icon={item.icon}
                    active={isActive(item.to)}
                    badge={item.to === "/notifications" ? unread : undefined}
                  />
                );
              })}
            </nav>
            <button
              onClick={() => setComposerOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-pu px-4 py-3.5 text-[15px] font-medium text-white shadow-soft transition-colors hover:bg-pu2"
            >
              <PenSquare className="h-4 w-4" />
              Create Post
            </button>
          </div>
          {me && (
            <div className="rounded-2xl border border-g2 bg-white p-3">
              <Link to={profileTo} className="flex items-center gap-3">
                <Avatar src={me.avatar_url} username={me.username} name={me.name} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-t1">{me.name}</div>
                  <div className="truncate text-xs text-t2">@{me.username}</div>
                </div>
                <button
                  onClick={(e) => { e.preventDefault(); handleLogout(); }}
                  className="rounded-lg p-2 text-t2 hover:bg-g1 hover:text-t1"
                  title="Sign out"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </Link>
            </div>
          )}
        </aside>

        {/* Center */}
        <main className="min-w-0 flex-1 border-x-0 py-4 md:border-x md:border-g2 md:py-0">
          <div className="mx-auto w-full max-w-[640px] py-4 pb-28 md:py-6 md:pb-10">
            {children}
          </div>
        </main>

        {/* Right sidebar */}
        <aside className="sticky top-0 hidden h-screen w-[280px] shrink-0 py-6 lg:block">
          <div className="surface-card p-5 shadow-soft">
            <h3 className="font-serif text-xl text-t1">वाणी</h3>
            <p className="mt-1 text-sm text-t2">The Voice of Bharat</p>
            <p className="mt-4 text-sm leading-relaxed text-t2">
              A calmer, more thoughtful social internet. More features arriving with every monsoon.
            </p>
          </div>
        </aside>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-g2 bg-white/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-[640px] items-center justify-around px-2 py-2">
          {nav.map((item) => {
            const to = item.to === "/profile" ? profileTo : item.to;
            const active = isActive(item.to);
            const showBadge = item.to === "/notifications" && unread && unread > 0;
            return (
              <Link
                key={item.label}
                to={to}
                className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] ${
                  active ? "text-pu" : "text-t2"
                }`}
              >
                <span className="relative">
                  <item.icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                  {showBadge ? (
                    <span className="absolute -right-1.5 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-pu px-1 text-[10px] font-medium text-white">
                      {unread > 9 ? "9+" : unread}
                    </span>
                  ) : null}
                </span>
                {item.label}
              </Link>
            );
          })}
          <button
            onClick={() => setComposerOpen(true)}
            className="flex flex-1 flex-col items-center gap-0.5 rounded-xl py-2 text-[11px] text-pu"
          >
            <PenSquare className="h-5 w-5" />
            Post
          </button>
        </div>
      </nav>

      <ComposerDialog open={composerOpen} onOpenChange={setComposerOpen} />
    </div>
  );
}
