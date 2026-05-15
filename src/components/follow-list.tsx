import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Avatar } from "./avatar";
import { FollowButton } from "./follow-button";
import { useSession } from "@/hooks/use-session";

type Kind = "followers" | "following";

export function FollowList({ username, kind }: { username: string; kind: Kind }) {
  const { user } = useSession();

  const { data: profile } = useQuery({
    queryKey: ["profile-min", username],
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id, username, name").eq("username", username).maybeSingle();
      return data;
    },
  });

  const { data: people, isLoading } = useQuery({
    queryKey: ["follow-list", profile?.id, kind],
    enabled: !!profile?.id,
    queryFn: async () => {
      const col = kind === "followers" ? "follower_id" : "following_id";
      const otherCol = kind === "followers" ? "following_id" : "follower_id";
      const { data: rows } = await supabase
        .from("follows")
        .select(col)
        .eq(otherCol, profile!.id)
        .order("created_at", { ascending: false });
      const ids = (rows ?? []).map((r) => (r as Record<string, string>)[col]);
      if (ids.length === 0) return [];
      const { data: profs } = await supabase
        .from("profiles")
        .select("id, username, name, avatar_url, bio")
        .in("id", ids);
      // Preserve original order from follows
      const byId = new Map((profs ?? []).map((p) => [p.id, p]));
      return ids.map((id) => byId.get(id)).filter(Boolean) as NonNullable<ReturnType<typeof byId.get>>[];
    },
  });

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <Link to="/profile/$username" params={{ username }} className="text-xs text-pu hover:underline">
          ← @{username}
        </Link>
        <h1 className="mt-1 font-serif text-2xl capitalize">{kind}</h1>
      </header>

      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !people || people.length === 0 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <p className="text-t2">
            {kind === "followers" ? "No followers yet." : "Not following anyone yet."}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-g2">
          {people.map((p) => (
            <li key={p.id} className="flex items-center gap-3 px-4 py-4 md:px-5">
              <Link to="/profile/$username" params={{ username: p.username }}>
                <Avatar src={p.avatar_url} username={p.username} name={p.name} size={44} />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to="/profile/$username" params={{ username: p.username }} className="block">
                  <div className="truncate font-medium text-t1 hover:underline">{p.name}</div>
                  <div className="truncate text-xs text-t2">@{p.username}</div>
                  {p.bio && <p className="mt-0.5 line-clamp-1 text-sm text-t2">{p.bio}</p>}
                </Link>
              </div>
              {user && user.id !== p.id && <FollowButton targetId={p.id} />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
