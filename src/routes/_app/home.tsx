import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSession } from "@/hooks/use-session";
import { fetchFeed, fetchRegionFeed } from "@/lib/vaaks";
import { VaakCard } from "@/components/vaak-card";
import { VaakComposer } from "@/components/vaak-composer";

export const Route = createFileRoute("/_app/home")({
  head: () => ({ meta: [{ title: "Feed — vaani" }] }),
  component: Home,
});

const FEED_INVALIDATE_KEYS = [["feed"]];

const tabs = [
  { id: "feed", label: "Feed" },
  { id: "india", label: "India" },
  { id: "world", label: "World" },
] as const;
type TabId = (typeof tabs)[number]["id"];

function Home() {
  const { user } = useSession();
  const [tab, setTab] = useState<TabId>("feed");

  const { data: vaaks, isLoading } = useQuery({
    queryKey: ["feed", tab, user?.id ?? null],
    queryFn: () =>
      tab === "feed" ? fetchFeed(user?.id ?? null) : fetchRegionFeed(tab, user?.id ?? null),
  });

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="py-3 font-serif text-2xl text-t1">Feed</h1>
        <div className="-mb-px flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`relative px-4 py-3 text-sm font-medium transition-colors ${
                tab === t.id ? "text-t1" : "text-t2 hover:text-t1"
              }`}
            >
              {t.label}
              {tab === t.id && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-pu" />
              )}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-4 px-4 md:px-5">
        <VaakComposer />
      </div>

      <div className="mt-6">
        {isLoading ? (
          <FeedSkeleton />
        ) : !vaaks || vaaks.length === 0 ? (
          <EmptyFeed tab={tab} />
        ) : (
          vaaks.map((v) => (
            <VaakCard
              key={`${v.id}-${v.reposted_by?.username ?? "o"}`}
              vaak={v}
              invalidateKeys={FEED_INVALIDATE_KEYS}
            />
          ))
        )}
      </div>
    </>
  );
}

function FeedSkeleton() {
  return (
    <div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="border-b border-g2 px-4 py-4 md:px-5">
          <div className="flex gap-3">
            <div className="h-11 w-11 shrink-0 animate-pulse rounded-full bg-g1" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-3/5 animate-pulse rounded bg-g1" />
              <div className="h-3 w-11/12 animate-pulse rounded bg-g1" />
              <div className="h-3 w-2/5 animate-pulse rounded bg-g1" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyFeed({ tab }: { tab: TabId }) {
  const headline =
    tab === "india"
      ? "Quiet from India right now."
      : tab === "world"
        ? "No posts from outside India yet."
        : "It's quiet here.";
  const sub =
    tab === "feed"
      ? "Share the first post and start a conversation."
      : "Add your location in Settings to be counted here.";
  return (
    <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
      <h3 className="font-serif text-2xl text-t1">{headline}</h3>
      <p className="mt-2 text-sm text-t2">{sub}</p>
    </div>
  );
}
