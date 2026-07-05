import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { fetchPost, fetchReplies, hydrateVaaks } from "@/lib/vaaks";
import { VaakCard } from "@/components/vaak-card";
import { VaakComposer } from "@/components/vaak-composer";
import { useMemo } from "react";

export const Route = createFileRoute("/_app/post/$id")({
  head: ({ params }) => ({
    meta: [
      { title: "Post — vaani" },
      {
        name: "description",
        content:
          "Read and reply to a post on vaani — the Bharat-first social platform for thoughtful conversation.",
      },
      { property: "og:title", content: "Post on vaani" },
      { property: "og:description", content: "Read and reply to this post on vaani." },
      { property: "og:url", content: `https://vaani.life/post/${params.id}` },
      { property: "og:type", content: "article" },
    ],
    links: [{ rel: "canonical", href: `https://vaani.life/post/${params.id}` }],
  }),
  component: Thread,
});

function Thread() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const navigate = useNavigate();
  const threadInvalidateKeys = useMemo(() => [["thread", id]], [id]);
  const mainPostInvalidateKeys = useMemo(() => [["thread", id], ["feed"]], [id]);

  const { data, isLoading } = useQuery({
    queryKey: ["thread", id, user?.id ?? null],
    queryFn: async () => {
      const post = await fetchPost(id);
      if (!post) return { post: null, replies: [], hydrated: null };
      const [hydrated, replies] = await Promise.all([
        hydrateVaaks([post], user?.id ?? null),
        fetchReplies(id, user?.id ?? null),
      ]);
      return { post, hydrated: hydrated[0], replies };
    },
  });

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 flex items-center gap-3 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <button
          onClick={() => navigate({ to: "/home" })}
          className="rounded-full p-2 text-t1 hover:bg-g1"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="font-serif text-xl">Post</h1>
      </header>
      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !data?.hydrated ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <p className="text-t2">This post doesn't exist.</p>
          <Link to="/home" className="mt-3 inline-block text-pu hover:underline">
            Back to feed
          </Link>
        </div>
      ) : (
        <>
          <VaakCard vaak={data.hydrated} invalidateKeys={mainPostInvalidateKeys} />
          <div className="border-b border-g2 px-4 py-4 md:px-5">
            <VaakComposer replyTo={id} placeholder="Write your reply…" compact />
          </div>
          {data.replies.map((r) => (
            <VaakCard key={r.id} vaak={r} invalidateKeys={threadInvalidateKeys} />
          ))}
        </>
      )}
    </>
  );
}
