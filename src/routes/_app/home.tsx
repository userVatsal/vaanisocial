import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useSession } from "@/hooks/use-session";
import { fetchSansaarFeed } from "@/lib/vaaks";
import { VaakCard } from "@/components/vaak-card";
import { VaakComposer } from "@/components/vaak-composer";

export const Route = createFileRoute("/_app/home")({
  head: () => ({ meta: [{ title: "Sansaar — vaani" }] }),
  component: Home,
});

const tabs = [
  { id: "sansaar", label: "Sansaar" },
  { id: "desh", label: "Desh" },
  { id: "vishwa", label: "Vishwa" },
] as const;

function Home() {
  const { user } = useSession();
  const [tab, setTab] = useState<typeof tabs[number]["id"]>("sansaar");
  const { data: vaaks, isLoading } = useQuery({
    queryKey: ["feed", "sansaar", user?.id ?? null],
    queryFn: () => fetchSansaarFeed(user?.id ?? null),
  });

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="py-3 font-serif text-2xl text-t1">Sansaar</h1>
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
              {tab === t.id && <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-pu" />}
            </button>
          ))}
        </div>
      </header>

      <div className="mt-4 px-4 md:px-5">
        <VaakComposer />
      </div>

      <div className="mt-6">
        {tab !== "sansaar" ? (
          <ComingSoon tab={tab} />
        ) : isLoading ? (
          <p className="px-5 py-12 text-center text-sm text-t2">Loading vaaks…</p>
        ) : !vaaks || vaaks.length === 0 ? (
          <EmptyFeed />
        ) : (
          vaaks.map((v) => <VaakCard key={`${v.id}-${v.reposted_by?.username ?? "o"}`} vaak={v} />)
        )}
      </div>
    </>
  );
}

function ComingSoon({ tab }: { tab: string }) {
  return (
    <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
      <h3 className="font-serif text-2xl text-t1 capitalize">{tab}</h3>
      <p className="mt-2 text-sm text-t2">Coming soon. We're tuning this part of the world.</p>
    </div>
  );
}

function EmptyFeed() {
  return (
    <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
      <h3 className="font-serif text-2xl text-t1">It's quiet here.</h3>
      <p className="mt-2 text-sm text-t2">Share the first vaak and start a conversation.</p>
    </div>
  );
}
