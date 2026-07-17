import { useMemo } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { fetchCommunityFeed } from "@/lib/vaaks";
import { VaakCard } from "@/components/vaak-card";
import { VaakComposer } from "@/components/vaak-composer";

export const Route = createFileRoute("/_app/communities/$slug")({
  head: ({ params }) => ({ meta: [{ title: `${params.slug} — vaani` }] }),
  component: CommunityPage,
});

function CommunityPage() {
  const { slug } = Route.useParams();
  const { user } = useSession();
  const qc = useQueryClient();

  const { data: community, isLoading } = useQuery({
    queryKey: ["community", slug],
    queryFn: async () => {
      const { data } = await supabase
        .from("sabhas")
        .select("id, slug, name, description, members:sabha_members(count)")
        .eq("slug", slug)
        .maybeSingle();
      return data;
    },
  });

  const { data: joined } = useQuery({
    queryKey: ["community-joined", community?.id, user?.id],
    enabled: !!community && !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("sabha_members")
        .select("id")
        .eq("sabha_id", community!.id)
        .eq("user_id", user!.id)
        .maybeSingle();
      return !!data;
    },
  });

  const { data: feed } = useQuery({
    queryKey: ["community-feed", community?.id, user?.id ?? null],
    enabled: !!community,
    queryFn: () => fetchCommunityFeed(community!.id, user?.id ?? null),
  });

  const communityFeedInvalidateKeys = useMemo(
    () => (community ? [["community-feed", community.id]] : [["feed"]]),
    [community],
  );

  const toggle = useMutation({
    mutationFn: async () => {
      if (!user || !community) return;
      if (joined) {
        await supabase
          .from("sabha_members")
          .delete()
          .eq("user_id", user.id)
          .eq("sabha_id", community.id);
      } else {
        await supabase.from("sabha_members").insert({ user_id: user.id, sabha_id: community.id });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["community", slug] });
      qc.invalidateQueries({ queryKey: ["community-joined", community?.id] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading) return <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>;
  if (!community)
    return (
      <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
        <p className="text-t2">No such community.</p>
      </div>
    );

  const memberCount = (community.members as { count: number }[] | null)?.[0]?.count ?? 0;

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="font-serif text-2xl">{community.name}</h1>
        <p className="text-xs text-t2">/{community.slug}</p>
      </header>

      <section className="px-4 py-5 md:px-5">
        <div className="surface-card p-5 shadow-soft">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-g1 text-pu">
              <Users className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-serif text-2xl text-t1">{community.name}</h2>
              <p className="text-sm text-t2">
                {memberCount} member{memberCount === 1 ? "" : "s"}
              </p>
              {community.description && (
                <p className="mt-2 text-[15px] text-t1">{community.description}</p>
              )}
            </div>
            <button
              onClick={() => toggle.mutate()}
              className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                joined
                  ? "border border-g2 bg-white text-t1 hover:bg-g1"
                  : "bg-pu text-white hover:bg-pu2"
              }`}
            >
              {joined ? "Joined" : "Join"}
            </button>
          </div>
        </div>
      </section>

      {joined && (
        <div className="px-4 md:px-5">
          <VaakComposer sabhaId={community.id} placeholder={`Share with ${community.name}…`} />
        </div>
      )}

      <div className="mt-6">
        {!feed || feed.length === 0 ? (
          <div className="mx-4 surface-card p-10 text-center md:mx-5">
            <p className="text-t2">No posts in this community yet.</p>
          </div>
        ) : (
          feed.map((v) => (
            <VaakCard key={v.id} vaak={v} invalidateKeys={communityFeedInvalidateKeys} />
          ))
        )}
      </div>
    </>
  );
}
