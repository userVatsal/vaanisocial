import { supabase } from "@/integrations/supabase/client";
import type { FeedVaak } from "@/components/vaak-card";

type RawPost = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  reply_to: string | null;
  sabha_id: string | null;
  image_url: string | null;
  is_pinned?: boolean;
  author: {
    username: string;
    name: string;
    avatar_url: string | null;
    location?: string | null;
  } | null;
  sabha: { slug: string; name: string } | null;
};

export async function hydrateVaaks(
  posts: RawPost[],
  currentUserId: string | null,
  reposted_by_map?: Map<string, { username: string; name: string }>,
): Promise<FeedVaak[]> {
  if (posts.length === 0) return [];
  const ids = posts.map((p) => p.id);

  const [likesRes, repostsRes, repliesRes, myLikesRes, myRepostsRes, myBookmarksRes] =
    await Promise.all([
      supabase.from("likes").select("post_id").in("post_id", ids),
      supabase.from("reposts").select("post_id").in("post_id", ids),
      supabase.from("posts").select("reply_to").in("reply_to", ids),
      currentUserId
        ? supabase.from("likes").select("post_id").eq("user_id", currentUserId).in("post_id", ids)
        : Promise.resolve({ data: [] as { post_id: string }[] }),
      currentUserId
        ? supabase.from("reposts").select("post_id").eq("user_id", currentUserId).in("post_id", ids)
        : Promise.resolve({ data: [] as { post_id: string }[] }),
      currentUserId
        ? supabase
            .from("bookmarks")
            .select("post_id")
            .eq("user_id", currentUserId)
            .in("post_id", ids)
        : Promise.resolve({ data: [] as { post_id: string }[] }),
    ]);

  const counts = (
    rows: { post_id?: string; reply_to?: string | null }[] | null,
    key: "post_id" | "reply_to",
  ) => {
    const m = new Map<string, number>();
    (rows ?? []).forEach((r) => {
      const id = r[key];
      if (!id) return;
      m.set(id, (m.get(id) ?? 0) + 1);
    });
    return m;
  };

  const likeCounts = counts(likesRes.data ?? [], "post_id");
  const repostCounts = counts(repostsRes.data ?? [], "post_id");
  const replyCounts = counts(repliesRes.data ?? [], "reply_to");
  const myLikes = new Set((myLikesRes.data ?? []).map((r) => r.post_id));
  const myReposts = new Set((myRepostsRes.data ?? []).map((r) => r.post_id));
  const myBookmarks = new Set((myBookmarksRes.data ?? []).map((r) => r.post_id));

  return posts.map((p) => ({
    id: p.id,
    content: p.content,
    created_at: p.created_at,
    user_id: p.user_id,
    reply_to: p.reply_to,
    sabha_id: p.sabha_id,
    image_url: p.image_url,
    is_pinned: !!p.is_pinned,
    author: p.author,
    sabha: p.sabha,
    likes: likeCounts.get(p.id) ?? 0,
    reposts: repostCounts.get(p.id) ?? 0,
    replies: replyCounts.get(p.id) ?? 0,
    liked: myLikes.has(p.id),
    reposted: myReposts.has(p.id),
    bookmarked: myBookmarks.has(p.id),
    reposted_by: reposted_by_map?.get(p.id) ?? null,
  }));
}

const POST_SELECT = `
  id, content, created_at, user_id, reply_to, sabha_id, image_url, is_pinned,
  author:profiles!posts_user_id_fkey(username, name, avatar_url),
  sabha:sabhas(slug, name)
`;

export async function fetchFeed(currentUserId: string | null): Promise<FeedVaak[]> {
  const { data: postsRaw, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .is("reply_to", null)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) throw error;

  const { data: repostRows } = await supabase
    .from("reposts")
    .select("post_id, created_at, profile:profiles!reposts_user_id_fkey(username, name)")
    .order("created_at", { ascending: false })
    .limit(50);

  const repostByPost = new Map<string, { username: string; name: string; created_at: string }>();
  (repostRows ?? []).forEach((r: unknown) => {
    if (r.profile && !repostByPost.has(r.post_id)) {
      repostByPost.set(r.post_id, { ...r.profile, created_at: r.created_at });
    }
  });

  const repostIds = Array.from(repostByPost.keys()).filter(
    (id) => !(postsRaw ?? []).some((p) => p.id === id),
  );

  let repostedPosts: RawPost[] = [];
  if (repostIds.length > 0) {
    const { data } = await supabase.from("posts").select(POST_SELECT).in("id", repostIds);
    repostedPosts = (data as RawPost[]) ?? [];
  }

  type Combined = RawPost & { _sortAt: string };
  const combined: Combined[] = [
    ...((postsRaw as RawPost[]) ?? []).map((p) => ({ ...p, _sortAt: p.created_at })),
    ...repostedPosts.map((p) => ({ ...p, _sortAt: repostByPost.get(p.id)!.created_at })),
  ].sort((a, b) => (a._sortAt < b._sortAt ? 1 : -1));

  const repostedByMap = new Map<string, { username: string; name: string }>();
  repostedPosts.forEach((p) => {
    const r = repostByPost.get(p.id);
    if (r) repostedByMap.set(p.id, { username: r.username, name: r.name });
  });

  return hydrateVaaks(combined, currentUserId, repostedByMap);
}

/** Feed filtered by author's `profiles.location`. region='india' includes India, region='world' excludes it. */
export async function fetchRegionFeed(
  region: "india" | "world",
  currentUserId: string | null,
): Promise<FeedVaak[]> {
  // OPTIMIZATION: Use !inner join to filter posts by author's location in a single database query.
  // This avoids fetching all profile IDs to the client and using a massive IN clause.
  const select = `
    id, content, created_at, user_id, reply_to, sabha_id, image_url, is_pinned,
    author:profiles!posts_user_id_fkey!inner(username, name, avatar_url, location),
    sabha:sabhas(slug, name)
  `;

  let query = supabase
    .from("posts")
    .select(select)
    .is("reply_to", null)
    .order("created_at", { ascending: false })
    .limit(50);

  if (region === "india") {
    query = query.ilike("author.location", "%india%");
  } else {
    // World: include posts where author location is NULL or does not contain "india"
    query = query.or("location.is.null,location.not.ilike.%india%", { foreignTable: "author" });
  }

  const { data, error } = await query;
  if (error) throw error;

  return hydrateVaaks((data as unknown as RawPost[]) ?? [], currentUserId);
}

export async function fetchPost(id: string): Promise<RawPost | null> {
  const { data, error } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as RawPost | null;
}

export async function fetchReplies(id: string, currentUserId: string | null) {
  const { data } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("reply_to", id)
    .order("created_at", { ascending: true })
    .limit(100);
  return hydrateVaaks((data as RawPost[]) ?? [], currentUserId);
}

export async function fetchUserVaaks(userId: string, currentUserId: string | null) {
  const { data } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("user_id", userId)
    .is("reply_to", null)
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(50);
  return hydrateVaaks((data as RawPost[]) ?? [], currentUserId);
}

export async function fetchUserReplies(userId: string, currentUserId: string | null) {
  const { data } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("user_id", userId)
    .not("reply_to", "is", null)
    .order("created_at", { ascending: false })
    .limit(50);
  return hydrateVaaks((data as RawPost[]) ?? [], currentUserId);
}

export async function fetchUserMedia(userId: string, currentUserId: string | null) {
  const { data } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("user_id", userId)
    .not("image_url", "is", null)
    .order("created_at", { ascending: false })
    .limit(50);
  return hydrateVaaks((data as RawPost[]) ?? [], currentUserId);
}

export async function fetchVaaksByIds(ids: string[], currentUserId: string | null) {
  if (!ids.length) return [];
  const { data } = await supabase.from("posts").select(POST_SELECT).in("id", ids);
  const order = new Map(ids.map((id, i) => [id, i]));
  const rows = ((data as RawPost[]) ?? []).sort(
    (a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0),
  );
  return hydrateVaaks(rows, currentUserId);
}

export async function fetchCommunityFeed(sabhaId: string, currentUserId: string | null) {
  const { data } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .eq("sabha_id", sabhaId)
    .is("reply_to", null)
    .order("created_at", { ascending: false })
    .limit(50);
  return hydrateVaaks((data as RawPost[]) ?? [], currentUserId);
}

export async function fetchHashtagFeed(tag: string, currentUserId: string | null) {
  const { data } = await supabase
    .from("posts")
    .select(POST_SELECT)
    .ilike("content", `%#${tag}%`)
    .order("created_at", { ascending: false })
    .limit(100);
  const re = new RegExp(
    `(^|[^a-zA-Z0-9_])#${tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![a-zA-Z0-9_])`,
    "i",
  );
  const filtered = ((data as RawPost[]) ?? []).filter((p) => re.test(p.content));
  return hydrateVaaks(filtered, currentUserId);
}

/** Top hashtags from the last `hours` hours, by frequency. */
export async function fetchTrendingHashtags(
  hours = 48,
  limit = 10,
): Promise<{ tag: string; count: number }[]> {
  const since = new Date(Date.now() - hours * 3600 * 1000).toISOString();
  const { data } = await supabase
    .from("posts")
    .select("content")
    .gte("created_at", since)
    .ilike("content", "%#%")
    .limit(500);
  const counts = new Map<string, number>();
  (data ?? []).forEach((row: { content: string | null }) => {
    const matches = String(row.content || "").match(/#([a-zA-Z0-9_]{2,40})/g) ?? [];
    matches.forEach((m) => {
      const tag = m.slice(1).toLowerCase();
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    });
  });
  return Array.from(counts.entries())
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}
