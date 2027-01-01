import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search as SearchIcon, TrendingUp, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "@/components/avatar";
import { VaakCard } from "@/components/vaak-card";
import { fetchTrendingHashtags, fetchVaaksByIds } from "@/lib/vaaks";

const SEARCH_INVALIDATE_KEYS = [["search-vaaks"]];

export const Route = createFileRoute("/_app/search")({
  head: () => ({ meta: [{ title: "Search — vaani" }] }),
  component: SearchPage,
});

const filters = [
  { id: "all", label: "All" },
  { id: "people", label: "People" },
  { id: "communities", label: "Communities" },
  { id: "posts", label: "Posts" },
] as const;
type FilterId = (typeof filters)[number]["id"];

function SearchPage() {
  const { user } = useSession();
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  const term = q.trim();

  const { data: trending } = useQuery({
    queryKey: ["trending-hashtags"],
    enabled: term.length < 2,
    queryFn: () => fetchTrendingHashtags(48, 10),
    staleTime: 5 * 60 * 1000,
  });

  const { data: people } = useQuery({
    queryKey: ["search-people", term],
    enabled: term.length >= 2 && (filter === "all" || filter === "people"),
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, username, name, avatar_url, bio")
        .or(`username.ilike.%${term}%,name.ilike.%${term}%`)
        .limit(15);
      return data ?? [];
    },
  });

  const { data: sabhas } = useQuery({
    queryKey: ["search-sabhas", term],
    enabled: term.length >= 2 && (filter === "all" || filter === "communities"),
    queryFn: async () => {
      const { data } = await supabase
        .from("sabhas")
        .select("id, slug, name, description")
        .or(`name.ilike.%${term}%,slug.ilike.%${term}%,description.ilike.%${term}%`)
        .limit(15);
      return data ?? [];
    },
  });

  const { data: vaaks } = useQuery({
    queryKey: ["search-vaaks", term, user?.id ?? null],
    enabled: term.length >= 2 && (filter === "all" || filter === "posts"),
    queryFn: async () => {
      const { data } = await supabase
        .from("posts")
        .select("id")
        .ilike("content", `%${term}%`)
        .order("created_at", { ascending: false })
        .limit(20);
      const ids = (data ?? []).map((d) => d.id);
      if (!ids.length) return [];
      return fetchVaaksByIds(ids, user?.id ?? null);
    },
  });

  const showPeople = filter === "all" || filter === "people";
  const showSabhas = filter === "all" || filter === "communities";
  const showVaaks = filter === "all" || filter === "posts";

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="sr-only">Search</h1>
        <label className="flex items-center gap-2 rounded-2xl border border-g2 bg-white px-4 py-2.5">
          <SearchIcon className="h-4 w-4 text-t2" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search posts, communities, people…"
            className="flex-1 bg-transparent text-[15px] focus:outline-none"
            autoFocus
          />
        </label>
        {term.length >= 2 && (
          <div className="-mb-px mt-2 flex gap-1">
            {filters.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`relative px-3 py-2 text-sm font-medium transition-colors ${
                  filter === f.id ? "text-t1" : "text-t2 hover:text-t1"
                }`}
              >
                {f.label}
                {filter === f.id && (
                  <span className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-pu" />
                )}
              </button>
            ))}
          </div>
        )}
      </header>

      {term.length < 2 ? (
        <section className="px-4 py-5 md:px-5">
          <div className="flex items-center gap-2 text-sm font-medium text-t2">
            <TrendingUp className="h-4 w-4 text-pu" />
            <h2>Trending in Bharat</h2>
          </div>
          {!trending || trending.length === 0 ? (
            <p className="mt-3 text-sm text-t2">
              No trending hashtags yet — be the first to start one.
            </p>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              {trending.map((t) => (
                <Link
                  key={t.tag}
                  to="/hashtag/$tag"
                  params={{ tag: t.tag }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-g2 bg-white px-3.5 py-1.5 text-sm text-t1 hover:border-pu/40 hover:bg-pu/5"
                >
                  <span className="text-pu">#{t.tag}</span>
                  <span className="text-xs text-t2">{t.count}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-6 py-4">
          {showPeople && people && people.length > 0 && (
            <Section title="People">
              <ul className="divide-y divide-g2">
                {people.map((p) => (
                  <li key={p.id}>
                    <Link
                      to="/profile/$username"
                      params={{ username: p.username }}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-g1/40 md:px-5"
                    >
                      <Avatar src={p.avatar_url} username={p.username} name={p.name} size={40} />
                      <div className="min-w-0">
                        <div className="truncate font-medium text-t1">{p.name}</div>
                        <div className="truncate text-xs text-t2">
                          @{p.username}
                          {p.bio ? ` · ${p.bio}` : ""}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {showSabhas && sabhas && sabhas.length > 0 && (
            <Section title="Communities">
              <ul className="divide-y divide-g2">
                {sabhas.map((s) => (
                  <li key={s.id}>
                    <Link
                      to="/communities/$slug"
                      params={{ slug: s.slug }}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-g1/40 md:px-5"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-g1 text-pu">
                        <Users className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-medium text-t1">{s.name}</div>
                        <div className="truncate text-xs text-t2">
                          /{s.slug}
                          {s.description ? ` · ${s.description}` : ""}
                        </div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {showVaaks && vaaks && vaaks.length > 0 && (
            <Section title="Posts">
              {vaaks.map((v) => (
                <VaakCard key={v.id} vaak={v} invalidateKeys={SEARCH_INVALIDATE_KEYS} />
              ))}
            </Section>
          )}
          {((showPeople && people && people.length === 0) || !showPeople) &&
            ((showSabhas && sabhas && sabhas.length === 0) || !showSabhas) &&
            ((showVaaks && vaaks && vaaks.length === 0) || !showVaaks) && (
              <div className="mx-4 surface-card p-10 text-center md:mx-5">
                <p className="text-t2">No results for "{term}".</p>
              </div>
            )}
        </div>
      )}
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="px-4 pb-2 text-sm font-medium text-t2 md:px-5">{title}</h2>
      {children}
    </section>
  );
}
