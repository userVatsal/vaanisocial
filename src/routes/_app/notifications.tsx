import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { AtSign, Heart, MessageCircle, Repeat2, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "@/components/avatar";

export const Route = createFileRoute("/_app/notifications")({
  head: () => ({ meta: [{ title: "Notifications — vaani" }] }),
  component: NotificationsPage,
});

type Notif = {
  id: string;
  type: "follow" | "like" | "reply" | "repost" | "mention";
  post_id: string | null;
  read_at: string | null;
  created_at: string;
  actor: { username: string; name: string; avatar_url: string | null } | null;
  post?: { content: string } | null;
};

type Filter = "all" | "mentions" | "follows" | "likes";

function NotificationsPage() {
  const { user } = useSession();
  const qc = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");

  const { data: notifs, isLoading } = useQuery({
    queryKey: ["notifications", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("notifications")
        .select("id, type, post_id, read_at, created_at, actor:profiles!notifications_actor_id_fkey(username,name,avatar_url), post:posts(content)")
        .eq("recipient_id", user!.id)
        .order("created_at", { ascending: false })
        .limit(100);
      if (!data) return [] as Notif[];
      return data as unknown as Notif[];
    },
  });

  useEffect(() => {
    if (!user) return;
    supabase
      .from("notifications")
      .update({ read_at: new Date().toISOString() })
      .eq("recipient_id", user.id)
      .is("read_at", null)
      .then(() => qc.invalidateQueries({ queryKey: ["notifications-unread"] }));
  }, [user, qc]);

  const filtered = useMemo(() => {
    if (!notifs) return [];
    if (filter === "all") return notifs;
    if (filter === "mentions") return notifs.filter((n) => n.type === "mention" || n.type === "reply");
    if (filter === "follows") return notifs.filter((n) => n.type === "follow");
    if (filter === "likes") return notifs.filter((n) => n.type === "like" || n.type === "repost");
    return notifs;
  }, [notifs, filter]);

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "mentions", label: "Mentions" },
    { id: "follows", label: "Follows" },
    { id: "likes", label: "Likes" },
  ];

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="font-serif text-2xl">Notifications</h1>
        <div className="mt-2 flex gap-1 overflow-x-auto">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                filter === t.id ? "bg-pu text-white" : "text-t2 hover:bg-g1"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>
      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : filtered.length === 0 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <h3 className="font-serif text-2xl text-t1">All quiet.</h3>
          <p className="mt-2 text-sm text-t2">When people follow you or react to your posts, you'll see it here.</p>
        </div>
      ) : (
        <ul className="stagger-children divide-y divide-g2">
          {filtered.map((n) => <NotifRow key={n.id} n={n} />)}
        </ul>
      )}
    </>
  );
}

function NotifRow({ n }: { n: Notif }) {
  const Icon =
    n.type === "follow" ? UserPlus
      : n.type === "like" ? Heart
        : n.type === "reply" ? MessageCircle
          : n.type === "mention" ? AtSign
            : Repeat2;
  const color = n.type === "like" ? "text-rose-500" : "text-pu";

  const verb =
    n.type === "follow" ? "followed you"
      : n.type === "like" ? "liked your post"
        : n.type === "reply" ? "replied to your post"
          : n.type === "mention" ? "mentioned you in a post"
            : "reposted your post";

  const href = n.type === "follow"
    ? (n.actor ? `/profile/${n.actor.username}` : "#")
    : (n.post_id ? `/post/${n.post_id}` : "#");

  return (
    <li className={`flex items-start gap-3 px-4 py-4 md:px-5 ${!n.read_at ? "bg-g1/40" : ""}`}>
      <Icon className={`mt-1 h-5 w-5 shrink-0 ${color}`} />
      {n.actor && (
        <Link to={`/profile/${n.actor.username}`} className="shrink-0">
          <Avatar src={n.actor.avatar_url} username={n.actor.username} name={n.actor.name} size={40} />
        </Link>
      )}
      <div className="min-w-0 flex-1">
        <Link to={href} className="block">
          <p className="text-[15px] text-t1">
            <b>{n.actor?.name ?? "Someone"}</b>{" "}
            <span className="text-t2">@{n.actor?.username ?? ""} · {verb}</span>
          </p>
          {n.post?.content && (
            <p className="mt-1 line-clamp-2 text-sm text-t2">{n.post.content}</p>
          )}
          <p className="mt-0.5 text-xs text-t2">{formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}</p>
        </Link>
      </div>
    </li>
  );
}
