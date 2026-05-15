import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Search as SearchIcon, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "@/components/avatar";
import { VaakCard } from "@/components/vaak-card";
import { fetchVaaksByIds } from "@/lib/vaaks";

export const Route = createFileRoute("/_app/search")({
  head: () => ({ meta: [{ title: "Search — vaani" }] }),
  component: SearchPage,
});

function SearchPage() {
  const { user } = useSession();
  const [q, setQ] = useState("");
  const term = q.trim();

  const { data: people } = useQuery({
    queryKey: ["search-people", term],
    enabled: term.length >= 2,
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
    enabled: term.length >= 2,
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
    enabled: term.length >= 2,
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
      </header>

      {term.length < 2 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <p className="text-t2">Type at least 2 characters to search.</p>
        </div>
      ) : (
        <div className="space-y-6 py-4">
          {people && people.length > 0 && (
            <Section title="People">
              <ul className="divide-y divide-g2">
                {people.map((p) => (
                  <li key={p.id}>
                    <Link to="/profile/$username" params={{ username: p.username }} className="flex items-center gap-3 px-4 py-3 hover:bg-g1/40 md:px-5">
                      <Avatar src={p.avatar_url} username={p.username} name={p.name} size={40} />
                      <div className="min-w-0">
                        <div className="truncate font-medium text-t1">{p.name}</div>
                        <div className="truncate text-xs text-t2">@{p.username}{p.bio ? ` · ${p.bio}` : ""}</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {sabhas && sabhas.length > 0 && (
            <Section title="Communities">
              <ul className="divide-y divide-g2">
                {sabhas.map((s) => (
                  <li key={s.id}>
                    <Link to="/communities/$slug" params={{ slug: s.slug }} className="flex items-center gap-3 px-4 py-3 hover:bg-g1/40 md:px-5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-g1 text-pu">
                        <Users className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate font-medium text-t1">{s.name}</div>
                        <div className="truncate text-xs text-t2">/{s.slug}{s.description ? ` · ${s.description}` : ""}</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}
          {vaaks && vaaks.length > 0 && (
            <Section title="Posts">
              {vaaks.map((v) => <VaakCard key={v.id} vaak={v} invalidateKeys={[["search-vaaks"]]} />)}
            </Section>
          )}
          {(!people?.length && !sabhas?.length && !vaaks?.length) && (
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
