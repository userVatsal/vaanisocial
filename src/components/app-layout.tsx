import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { Home, Users, User as UserIcon, PenSquare, LogOut, Bell, Search, Settings, Rocket, Bot, Sparkles, Bookmark, Menu, X, MessageSquare } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Avatar } from "./avatar";
import { ComposerDialog } from "./composer-dialog";

const nav = [
  { to: "/home", label: "Feed", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/communities", label: "Communities", icon: Users },
  { to: "/launchpad", label: "Launch Pad", icon: Rocket },
  { to: "/agents", label: "AI Agents", icon: Bot },
  { to: "/messages", label: "Messages", icon: MessageSquare },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/bookmarks", label: "Bookmarks", icon: Bookmark },
  { to: "/profile", label: "Profile", icon: UserIcon },
  { to: "/pricing", label: "Pricing", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;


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
    refetchInterval: 60000,
  });
}

function useDmUnread() {
  const { user } = useSession();
  return useQuery({
    queryKey: ["dm-unread-total", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { count } = await supabase
        .from("messages")
        .select("id", { count: "exact", head: true })
        .neq("sender_id", user!.id)
        .is("read_at", null);
      return count ?? 0;
    },
    refetchInterval: 60000,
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
  const { user } = useSession();
  const { data: me } = useMyProfile();
  const { data: unread } = useUnreadCount();
  const { data: dmUnread } = useDmUnread();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [composerOpen, setComposerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  // Realtime: live notifications + DM badge
  useEffect(() => {
    if (!user) return;
    const notifCh = supabase
      .channel(`notif-${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `recipient_id=eq.${user.id}` },
        (payload) => {
          qc.invalidateQueries({ queryKey: ["notifications-unread"] });
          qc.invalidateQueries({ queryKey: ["notifications"] });
          const t = (payload.new as { type?: string })?.type;
          toast(
            t === "follow" ? "New follower" :
            t === "like" ? "Someone liked your post" :
            t === "reply" ? "New reply" :
            t === "repost" ? "Someone reposted you" :
            t === "mention" ? "You were mentioned" : "New notification"
          );
        },
      )
      .subscribe();
    const msgCh = supabase
      .channel(`msg-${user.id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          const m = payload.new as { sender_id?: string };
          if (m.sender_id && m.sender_id !== user.id) {
            qc.invalidateQueries({ queryKey: ["dm-unread-total"] });
            qc.invalidateQueries({ queryKey: ["conversations"] });
          }
        },
      )
      .subscribe();
    return () => { supabase.removeChannel(notifCh); supabase.removeChannel(msgCh); };
  }, [user, qc]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const isActive = (to: string) => {
    if (to === "/profile" && me) return pathname === `/profile/${me.username}`;
    return pathname === to || pathname.startsWith(to + "/");
  };

  const badgeFor = (to: string) =>
    to === "/notifications" ? unread :
    to === "/messages" ? dmUnread : undefined;

  const profileTo = me ? `/profile/${me.username}` : "/profile";

  return (
    <div className="min-h-screen bg-page text-t1">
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

      {/* Mobile bottom nav — 4 primary tabs + center compose button */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t border-g2 bg-white/95 backdrop-blur md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="mx-auto flex max-w-[640px] items-stretch justify-around px-2 py-1.5">
          <BottomTab item={nav[0]} active={isActive("/home")} unread={unread} profileTo={profileTo} />
          <BottomTab item={nav[1]} active={isActive("/search")} unread={unread} profileTo={profileTo} />

          {/* Center compose */}
          <button
            onClick={() => setComposerOpen(true)}
            className="-mt-5 inline-flex h-14 w-14 shrink-0 items-center justify-center self-center rounded-2xl bg-pu text-white shadow-pop transition-transform active:scale-95"
            aria-label="Create post"
          >
            <PenSquare className="h-6 w-6" />
          </button>

          <BottomTab item={nav[5]} active={isActive("/notifications")} unread={unread} profileTo={profileTo} />

          <button
            onClick={() => setMoreOpen(true)}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] text-t2 transition-colors"
            aria-label="More"
          >
            <Menu className="h-6 w-6" strokeWidth={1.75} />
            <span className="leading-tight">More</span>
          </button>
        </div>
      </nav>

      {/* Mobile "More" drawer — covers the rest of the nav */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 md:hidden"
          onClick={() => setMoreOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="absolute inset-0 animate-[vaaniFadeIn_0.2s_ease-out] bg-black/40" />
          <div
            className="absolute inset-x-0 bottom-0 max-h-[85vh] animate-[vaaniFadeUp_0.25s_cubic-bezier(0.22,1,0.36,1)] overflow-y-auto rounded-t-3xl bg-white p-4 shadow-pop"
            style={{ paddingBottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-g2" />
            <div className="mb-2 flex items-center justify-between px-2">
              <h2 className="font-serif text-xl text-t1">Menu</h2>
              <button
                onClick={() => setMoreOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-t2 hover:bg-g1"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {me && (
              <Link
                to={profileTo}
                onClick={() => setMoreOpen(false)}
                className="mb-2 flex items-center gap-3 rounded-2xl border border-g2 bg-white p-3"
              >
                <Avatar src={me.avatar_url} username={me.username} name={me.name} size={40} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-medium text-t1">{me.name}</div>
                  <div className="truncate text-xs text-t2">@{me.username}</div>
                </div>
              </Link>
            )}

            <ul className="stagger-children space-y-1">
              {nav.map((item) => {
                const to = item.to === "/profile" ? profileTo : item.to;
                const active = isActive(item.to);
                const Icon = item.icon;
                return (
                  <li key={item.label}>
                    <Link
                      to={to}
                      onClick={() => setMoreOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] ${
                        active ? "bg-g1 text-pu font-medium" : "text-t1 hover:bg-g1"
                      }`}
                    >
                      <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                      <span>{item.label}</span>
                      {item.to === "/notifications" && unread && unread > 0 ? (
                        <span className="ml-auto inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-pu px-1.5 text-[11px] font-medium text-white">
                          {unread > 9 ? "9+" : unread}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
              <li>
                <button
                  onClick={() => { setMoreOpen(false); handleLogout(); }}
                  className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-[15px] text-t1 hover:bg-g1"
                >
                  <LogOut className="h-5 w-5" />
                  Sign out
                </button>
              </li>
            </ul>
          </div>
        </div>
      )}

      <ComposerDialog open={composerOpen} onOpenChange={setComposerOpen} />
    </div>
  );
}

function BottomTab({
  item,
  active,
  unread,
  profileTo,
}: {
  item: { to: string; label: string; icon: typeof Home };
  active: boolean;
  unread?: number;
  profileTo: string;
}) {
  const to = item.to === "/profile" ? profileTo : item.to;
  const showBadge = item.to === "/notifications" && unread && unread > 0;
  const Icon = item.icon;
  return (
    <Link
      to={to}
      className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] transition-colors ${
        active ? "text-pu" : "text-t2"
      }`}
    >
      <span className="relative">
        <Icon className={`h-6 w-6 transition-transform ${active ? "scale-110" : ""}`} strokeWidth={active ? 2.25 : 1.75} />
        {showBadge ? (
          <span className="absolute -right-1.5 -top-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-pu px-1 text-[10px] font-medium text-white">
            {unread! > 9 ? "9+" : unread}
          </span>
        ) : null}
      </span>
      <span className="leading-tight">{item.label}</span>
    </Link>
  );
}
