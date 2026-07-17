import { useMemo } from "react";
import { createFileRoute, useParams, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Hash, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { VaakCard } from "@/components/vaak-card";
import { fetchHashtagFeed } from "@/lib/vaaks";

export const Route = createFileRoute("/_app/hashtag/$tag")({
  head: ({ params }) => ({
    meta: [
      { title: `#${params.tag} — vaani` },
      { name: "description", content: `Vaaks tagged with #${params.tag} on vaani.` },
    ],
  }),
  component: HashtagPage,
});

function HashtagPage() {
  const { tag } = useParams({ from: "/_app/hashtag/$tag" });
  const { user } = useSession();
  const tagLower = tag.toLowerCase();

  const hashtagInvalidateKeys = useMemo(
    () => [["hashtag", tagLower, user?.id ?? undefined]],
    [tagLower, user?.id],
  );

  const { data: vaaks, isLoading } = useQuery({
    queryKey: ["hashtag", tagLower, user?.id ?? null],
    queryFn: () => fetchHashtagFeed(tagLower, user?.id ?? null),
  });

  const { data: trending } = useQuery({
    queryKey: ["trending-hashtags"],
    queryFn: async () => {
      const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
      const { data } = await supabase
        .from("posts")
        .select("content")
        .gte("created_at", since)
        .ilike("content", "%#%")
        .limit(500);
      const counts = new Map<string, number>();
      (data ?? []).forEach((p) => {
        const matches = p.content.match(/#[a-zA-Z0-9_]{2,40}/g) ?? [];
        matches.forEach((m) => {
          const t = m.slice(1).toLowerCase();
          counts.set(t, (counts.get(t) ?? 0) + 1);
        });
      });
      return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
    },
  });

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-4 backdrop-blur md:-mx-5 md:px-5">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-pu/10 text-pu">
            <Hash className="h-6 w-6" />
          </div>
          <div>
            <h1 className="font-serif text-2xl text-t1">#{tagLower}</h1>
            <p className="text-sm text-t2">
              {vaaks?.length ?? 0} vaak{(vaaks?.length ?? 0) === 1 ? "" : "s"}
            </p>
          </div>
        </div>
      </header>

      {trending && trending.length > 0 && (
        <div className="border-b border-g2 px-4 py-3 md:px-5">
          <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-t3">
            <TrendingUp className="h-3 w-3" /> Trending this week
          </div>
          <div className="flex flex-wrap gap-1.5">
            {trending.map(([t, c]) => (
              <Link
                key={t}
                to="/hashtag/$tag"
                params={{ tag: t }}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                  t === tagLower
                    ? "border-pu bg-pu text-white"
                    : "border-g2 bg-white text-t2 hover:border-pu/40 hover:text-pu"
                }`}
              >
                #{t} <span className="text-[10px] opacity-70">·{c}</span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !vaaks || vaaks.length === 0 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <Hash className="mx-auto h-8 w-8 text-pu" />
          <h3 className="mt-3 font-serif text-2xl text-t1">No vaaks yet.</h3>
          <p className="mt-2 text-sm text-t2">Be the first to post with #{tagLower}.</p>
        </div>
      ) : (
        <ul className="divide-y divide-g2">
          {vaaks.map((v) => (
            <VaakCard key={v.id} vaak={v} invalidateKeys={hashtagInvalidateKeys} />
          ))}
        </ul>
      )}
    </>
  );
}
