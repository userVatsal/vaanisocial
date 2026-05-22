import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, Rocket, ArrowUp, Globe, Search, Trophy, Flame, Calendar, Filter, X } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UnauthGate } from "@/components/unauth-gate";
import ogImage from "/og/launchpad.jpg?url";

export const Route = createFileRoute("/_app/launchpad/")({
  head: () => ({
    meta: [
      { title: "Launch Pad — vaani" },
      { name: "description", content: "Discover, search and upvote Indian startups launching on vaani. Filter by category, stage and city." },
      { property: "og:title", content: "Launch Pad — vaani" },
      { property: "og:description", content: "Home-ground for Indian startups. Discover, upvote and follow the founders building India online." },
      { property: "og:url", content: "https://vaani.life/launchpad" },
      { property: "og:image", content: `https://vaani.life${ogImage}` },
      { name: "twitter:image", content: `https://vaani.life${ogImage}` },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/launchpad" }],
  }),
  component: LaunchPadGate,
});

function LaunchPadGate() {
  const { user, loading } = useSession();
  if (loading) {
    return <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>;
  }
  if (!user) {
    return (
      <UnauthGate
        pageName="Launch Pad"
        description="Launch Pad is home-ground for Indian startups. Sign in to discover, upvote and follow the founders building India online."
        features={[
          "Browse Today, Trending, This Week and Hall of Fame",
          "Filter by category, stage and city",
          "Launch your own startup in 60 seconds",
        ]}
      />
    );
  }
  return <LaunchPadList />;
}

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

const CATEGORIES = ["AI", "Fintech", "SaaS", "D2C", "Health", "EdTech", "Climate", "Gaming", "Dev Tools", "Social", "Marketplace", "Other"] as const;
const STAGES = ["Idea", "MVP", "Beta", "Revenue", "Scaling"] as const;
const CITIES = ["Bengaluru", "Mumbai", "Delhi NCR", "Hyderabad", "Pune", "Chennai", "Kolkata", "Ahmedabad", "Jaipur", "Remote", "Other"] as const;

type Tab = "today" | "trending" | "week" | "upcoming" | "all" | "hall";

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "today", label: "Today", icon: Rocket },
  { id: "trending", label: "Trending", icon: Flame },
  { id: "week", label: "This week", icon: ArrowUp },
  { id: "upcoming", label: "Upcoming", icon: Calendar },
  { id: "all", label: "All", icon: Globe },
  { id: "hall", label: "Hall of Fame", icon: Trophy },
];

function LaunchPadList() {
  const { user } = useSession();
  const [openCreate, setOpenCreate] = useState(false);
  const [tab, setTab] = useState<Tab>("today");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("");
  const [stage, setStage] = useState<string>("");
  const [city, setCity] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  // Trending: top upvoted in last 24h
  const { data: trendingIds } = useQuery({
    queryKey: ["trending-ids"],
    enabled: tab === "trending",
    queryFn: async () => {
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data } = await supabase.from("company_upvotes").select("company_id").gte("created_at", since);
      const counts = new Map<string, number>();
      for (const r of data ?? []) counts.set(r.company_id, (counts.get(r.company_id) ?? 0) + 1);
      return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 50).map(([id, c]) => ({ id, c }));
    },
  });

  const { data: companies, isLoading } = useQuery({
    queryKey: ["companies-list", tab, today, search, category, stage, city, trendingIds?.map((t) => t.id).join(",")],
    queryFn: async () => {
      let q = supabase
        .from("companies")
        .select("id, slug, name, tagline, logo_url, website, launching_at, category, stage, city, created_at, upvotes:company_upvotes(count)")
        .limit(100);

      if (tab === "today") q = q.eq("launching_at", today);
      else if (tab === "week") q = q.gte("created_at", new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());
      else if (tab === "upcoming") q = q.gt("launching_at", today).order("launching_at", { ascending: true });
      else if (tab === "trending") {
        const ids = (trendingIds ?? []).map((t) => t.id);
        if (ids.length === 0) return [];
        q = q.in("id", ids);
      }

      if (search.trim()) q = q.or(`name.ilike.%${search.trim()}%,tagline.ilike.%${search.trim()}%`);
      if (category) q = q.eq("category", category);
      if (stage) q = q.eq("stage", stage);
      if (city) q = q.eq("city", city);

      if (tab !== "upcoming") q = q.order("created_at", { ascending: false });

      const { data } = await q;
      if (!data) return [];

      // Sort by upvote count for ranked tabs
      const withCount = data.map((c) => ({ ...c, _count: ((c.upvotes as { count: number }[] | null)?.[0]?.count ?? 0) }));
      if (tab === "today" || tab === "week" || tab === "all" || tab === "hall") {
        withCount.sort((a, b) => b._count - a._count);
      } else if (tab === "trending" && trendingIds) {
        const order = new Map(trendingIds.map((t, i) => [t.id, i]));
        withCount.sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
      }
      return tab === "hall" ? withCount.slice(0, 25) : withCount;
    },
  });

  const { data: myUpvotes } = useQuery({
    queryKey: ["my-company-upvotes", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("company_upvotes").select("company_id").eq("user_id", user!.id);
      return new Set((data ?? []).map((d) => d.company_id));
    },
  });

  const activeFilterCount = (category ? 1 : 0) + (stage ? 1 : 0) + (city ? 1 : 0);

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 backdrop-blur md:-mx-5 md:px-5">
        <div className="flex items-center justify-between py-3">
          <h1 className="font-serif text-2xl">Launch Pad</h1>
          <button
            onClick={() => setOpenCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-pu px-3.5 py-2 text-sm font-medium text-white hover:bg-pu2"
          >
            <Plus className="h-4 w-4" /> Launch
          </button>
        </div>

        {/* Tabs — horizontally scrollable on mobile */}
        <div className="-mx-4 overflow-x-auto px-4 md:-mx-5 md:px-5">
          <div className="flex min-w-max gap-1">
            {TABS.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`relative flex items-center gap-1.5 whitespace-nowrap px-3 py-3 text-sm font-medium transition-colors ${active ? "text-t1" : "text-t2 hover:text-t1"}`}
                >
                  <Icon className="h-3.5 w-3.5" /> {t.label}
                  {active && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-pu" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Search + filter toggle */}
        <div className="flex items-center gap-2 pb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-t3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search startups…"
              className="w-full rounded-xl border border-g2 bg-white py-2 pl-9 pr-9 text-sm focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-t3 hover:bg-g1">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters((s) => !s)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${showFilters || activeFilterCount > 0 ? "border-pu bg-pu/5 text-pu" : "border-g2 bg-white text-t2 hover:border-pu/40"}`}
          >
            <Filter className="h-4 w-4" /> Filters
            {activeFilterCount > 0 && <span className="rounded-full bg-pu px-1.5 text-[10px] font-bold text-white">{activeFilterCount}</span>}
          </button>
        </div>

        {showFilters && (
          <div className="space-y-2 pb-3 animate-[vaaniFadeUp_0.2s_ease-out]">
            <FilterRow label="Category" options={[...CATEGORIES]} value={category} onChange={setCategory} />
            <FilterRow label="Stage" options={[...STAGES]} value={stage} onChange={setStage} />
            <FilterRow label="City" options={[...CITIES]} value={city} onChange={setCity} />
            {activeFilterCount > 0 && (
              <button
                onClick={() => { setCategory(""); setStage(""); setCity(""); }}
                className="text-xs text-t3 hover:text-pu"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </header>

      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !companies || companies.length === 0 ? (
        <EmptyState tab={tab} hasFilters={!!search || activeFilterCount > 0} />
      ) : (
        <ul className="stagger-children divide-y divide-g2">
          {companies.map((c, idx) => {
            const upvoted = myUpvotes?.has(c.id);
            const showRank = tab === "today" || tab === "week" || tab === "all" || tab === "hall" || tab === "trending";
            return (
              <li key={c.id} className="flex items-start gap-3 px-4 py-4 transition-all duration-200 hover:bg-g1/40 md:px-5">
                {showRank && <RankBadge rank={idx + 1} tab={tab} />}
                <Link to="/launchpad/$slug" params={{ slug: c.slug }} className="shrink-0">
                  {c.logo_url ? (
                    <img src={c.logo_url} alt={c.name} className="h-12 w-12 rounded-2xl object-cover" />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-g1 text-pu">
                      <Rocket className="h-5 w-5" />
                    </div>
                  )}
                </Link>
                <div className="min-w-0 flex-1">
                  <Link to="/launchpad/$slug" params={{ slug: c.slug }}>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="truncate font-medium text-t1 hover:underline">{c.name}</span>
                      {tab === "hall" && idx === 0 && <Trophy className="h-3.5 w-3.5 text-amber-500" />}
                    </div>
                    {c.tagline && <p className="line-clamp-2 text-sm text-t2">{c.tagline}</p>}
                    <div className="mt-1 flex flex-wrap items-center gap-1.5">
                      {c.category && <Tag>{c.category}</Tag>}
                      {c.stage && <Tag tone="stage">{c.stage}</Tag>}
                      {c.city && <Tag tone="city">{c.city}</Tag>}
                      {tab === "upcoming" && c.launching_at && (
                        <span className="inline-flex items-center gap-1 text-xs text-pu"><Calendar className="h-3 w-3" />{c.launching_at}</span>
                      )}
                      {c.website && (
                        <span className="inline-flex items-center gap-1 text-xs text-t3">
                          <Globe className="h-3 w-3" /> {safeHostname(c.website)}
                        </span>
                      )}
                    </div>
                  </Link>
                </div>
                <UpvoteButton companyId={c.id} count={c._count} upvoted={!!upvoted} />
              </li>
            );
          })}
        </ul>
      )}

      <CreateCompanyDialog open={openCreate} onOpenChange={setOpenCreate} />
    </>
  );
}

function safeHostname(url: string) {
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; }
}

function Tag({ children, tone = "category" }: { children: React.ReactNode; tone?: "category" | "stage" | "city" }) {
  const cls =
    tone === "stage" ? "bg-amber-50 text-amber-700 border-amber-200"
    : tone === "city" ? "bg-emerald-50 text-emerald-700 border-emerald-200"
    : "bg-pu/5 text-pu border-pu/20";
  return <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${cls}`}>{children}</span>;
}

function RankBadge({ rank, tab }: { rank: number; tab: Tab }) {
  const tone = rank === 1 ? "bg-amber-100 text-amber-700 border-amber-300"
    : rank === 2 ? "bg-slate-100 text-slate-700 border-slate-300"
    : rank === 3 ? "bg-orange-100 text-orange-700 border-orange-300"
    : "bg-g1 text-t3 border-g2";
  return (
    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold ${tone}`} title={`#${rank} ${tab}`}>
      {rank}
    </div>
  );
}

function FilterRow({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-t3">{label}</div>
      <div className="-mx-1 flex flex-wrap gap-1">
        {options.map((o) => {
          const active = value === o;
          return (
            <button
              key={o}
              onClick={() => onChange(active ? "" : o)}
              className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${active ? "border-pu bg-pu text-white" : "border-g2 bg-white text-t2 hover:border-pu/40 hover:text-pu"}`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function EmptyState({ tab, hasFilters }: { tab: Tab; hasFilters: boolean }) {
  const messages: Record<Tab, { title: string; sub: string }> = {
    today: { title: "Nothing launching today.", sub: "Be the first to launch on vaani." },
    trending: { title: "No fire yet.", sub: "Upvote your favourites to make them trend." },
    week: { title: "A quiet week.", sub: "Submit your startup to kick things off." },
    upcoming: { title: "No upcoming launches.", sub: "Schedule a launch date when you submit." },
    all: { title: "No companies yet.", sub: "Be the first to launch." },
    hall: { title: "Hall is empty.", sub: "Top all-time startups will appear here." },
  };
  const m = hasFilters ? { title: "No matches.", sub: "Try clearing filters or searching differently." } : messages[tab];
  return (
    <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
      <Rocket className="mx-auto h-8 w-8 text-pu" />
      <h3 className="mt-3 font-serif text-2xl text-t1">{m.title}</h3>
      <p className="mt-2 text-sm text-t2">{m.sub}</p>
    </div>
  );
}

function UpvoteButton({ companyId, count, upvoted }: { companyId: string; count: number; upvoted: boolean }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const toggle = async () => {
    if (!user) return toast.error("Sign in to upvote");
    if (upvoted) {
      await supabase.from("company_upvotes").delete().eq("user_id", user.id).eq("company_id", companyId);
    } else {
      const { error } = await supabase.from("company_upvotes").insert({ user_id: user.id, company_id: companyId });
      if (error && !error.message.includes("duplicate")) return toast.error(error.message);
    }
    qc.invalidateQueries({ queryKey: ["companies-list"] });
    qc.invalidateQueries({ queryKey: ["my-company-upvotes"] });
    qc.invalidateQueries({ queryKey: ["company"] });
    qc.invalidateQueries({ queryKey: ["trending-ids"] });
  };
  return (
    <button
      onClick={toggle}
      className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95 ${
        upvoted ? "border-pu bg-pu/5 text-pu scale-105" : "border-g2 bg-white text-t2 hover:border-pu/40 hover:text-pu hover:-translate-y-0.5"
      }`}
    >
      <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
      <span key={count} className="animate-[vaaniScaleIn_0.3s_ease-out]">{count}</span>
    </button>
  );
}

const companySchema = z.object({
  name: z.string().trim().min(1).max(60),
  slug: z.string().regex(/^[a-z0-9-]{2,40}$/, "2–40 lowercase letters, numbers, dashes"),
  tagline: z.string().trim().max(140).optional(),
  description: z.string().trim().max(2000).optional(),
  website: z.string().url().optional().or(z.literal("")),
  logo_url: z.string().url().optional().or(z.literal("")),
  launching_at: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")),
  category: z.string().optional(),
  stage: z.string().optional(),
  city: z.string().optional(),
});

function CreateCompanyDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: "", slug: "", tagline: "", description: "", website: "", logo_url: "",
    launching_at: new Date().toISOString().slice(0, 10),
    category: "", stage: "", city: "",
  });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    const parsed = companySchema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("companies").insert({
      creator_id: user.id,
      name: parsed.data.name,
      slug: parsed.data.slug,
      tagline: parsed.data.tagline || null,
      description: parsed.data.description || null,
      website: parsed.data.website || null,
      logo_url: parsed.data.logo_url || null,
      launching_at: parsed.data.launching_at || null,
      category: parsed.data.category || null,
      stage: parsed.data.stage || null,
      city: parsed.data.city || null,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["companies-list"] });
    toast.success("Launched 🚀");
    onOpenChange(false);
    setForm({ name: "", slug: "", tagline: "", description: "", website: "", logo_url: "", launching_at: new Date().toISOString().slice(0, 10), category: "", stage: "", city: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-g2 sm:max-w-[520px]">
        <DialogHeader><DialogTitle className="font-serif text-2xl">Launch a company</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Field label="Name" value={form.name} onChange={(v) => { set("name")(v); if (!form.slug) set("slug")(slugify(v)); }} />
          <Field label="Slug" value={form.slug} onChange={(v) => set("slug")(slugify(v))} hint="Used in the URL" />
          <Field label="Tagline" value={form.tagline} onChange={set("tagline")} hint="One line. Max 140 chars." />
          <TextArea label="Description" value={form.description} onChange={set("description")} max={2000} />
          <Select label="Category" value={form.category} onChange={set("category")} options={[...CATEGORIES]} />
          <Select label="Stage" value={form.stage} onChange={set("stage")} options={[...STAGES]} />
          <Select label="City" value={form.city} onChange={set("city")} options={[...CITIES]} />
          <Field label="Website" value={form.website} onChange={set("website")} placeholder="https://" />
          <Field label="Logo URL" value={form.logo_url} onChange={set("logo_url")} placeholder="https://" />
          <Field label="Launching on" type="date" value={form.launching_at} onChange={set("launching_at")} />
          <button onClick={submit} disabled={busy} className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white hover:bg-pu2 disabled:opacity-50">
            {busy ? "Launching…" : "Launch"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, value, onChange, hint, placeholder, type = "text" }: { label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string; type?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20" />
      {hint && <span className="mt-1 block text-xs text-t3">{hint}</span>}
    </label>
  );
}
function TextArea({ label, value, onChange, max }: { label: string; value: string; onChange: (v: string) => void; max: number }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} maxLength={max} rows={4} className="mt-1.5 w-full resize-none rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20" />
    </label>
  );
}
function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20">
        <option value="">—</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
