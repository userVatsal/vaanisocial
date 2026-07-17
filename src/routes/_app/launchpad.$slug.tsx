import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import {
  ArrowUp,
  Globe,
  Rocket,
  Calendar,
  Pencil,
  BarChart3,
  MessageSquare,
  Hash,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { VaakComposer } from "@/components/vaak-composer";
import { VaakCard } from "@/components/vaak-card";
import { fetchHashtagFeed } from "@/lib/vaaks";

export const Route = createFileRoute("/_app/launchpad/$slug")({
  head: ({ params }) => ({ meta: [{ title: `${params.slug} — Launch Pad — vaani` }] }),
  component: CompanyPage,
});

const CATEGORIES = [
  "AI",
  "Fintech",
  "SaaS",
  "D2C",
  "Health",
  "EdTech",
  "Climate",
  "Gaming",
  "Dev Tools",
  "Social",
  "Marketplace",
  "Other",
];
const STAGES = ["Idea", "MVP", "Beta", "Revenue", "Scaling"];
const CITIES = [
  "Bengaluru",
  "Mumbai",
  "Delhi NCR",
  "Hyderabad",
  "Pune",
  "Chennai",
  "Kolkata",
  "Ahmedabad",
  "Jaipur",
  "Remote",
  "Other",
];

function CompanyPage() {
  const { slug } = useParams({ from: "/_app/launchpad/$slug" });
  const { user } = useSession();
  const qc = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [tab, setTab] = useState<"about" | "discussion" | "analytics">("about");

  const { data: company, isLoading } = useQuery({
    queryKey: ["company", slug],
    queryFn: async () => {
      const { data } = await supabase
        .from("companies")
        .select(
          "id, slug, name, tagline, description, logo_url, website, launching_at, category, stage, city, creator_id, created_at, upvotes:company_upvotes(count)",
        )
        .eq("slug", slug)
        .maybeSingle();
      return data;
    },
  });

  const { data: creator } = useQuery({
    queryKey: ["company-creator", company?.creator_id],
    enabled: !!company?.creator_id,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("username, name")
        .eq("id", company!.creator_id)
        .maybeSingle();
      return data;
    },
  });

  const { data: upvoted } = useQuery({
    queryKey: ["company-upvoted", company?.id, user?.id],
    enabled: !!company && !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("company_upvotes")
        .select("id")
        .eq("company_id", company!.id)
        .eq("user_id", user!.id)
        .maybeSingle();
      return !!data;
    },
  });

  const isOwner = !!user && !!company && user.id === company.creator_id;

  if (isLoading) return <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>;
  if (!company) return <p className="px-5 py-12 text-center text-sm text-t2">Not found.</p>;

  const count = (company.upvotes as { count: number }[] | null)?.[0]?.count ?? 0;

  const toggleUpvote = async () => {
    if (!user) return toast.error("Sign in to upvote");
    if (upvoted) {
      await supabase
        .from("company_upvotes")
        .delete()
        .eq("user_id", user.id)
        .eq("company_id", company.id);
    } else {
      const { error } = await supabase
        .from("company_upvotes")
        .insert({ user_id: user.id, company_id: company.id });
      if (error && !error.message.includes("duplicate")) return toast.error(error.message);
    }
    qc.invalidateQueries({ queryKey: ["company", slug] });
    qc.invalidateQueries({ queryKey: ["company-upvoted"] });
    qc.invalidateQueries({ queryKey: ["my-company-upvotes"] });
    qc.invalidateQueries({ queryKey: ["company-analytics"] });
  };

  return (
    <article className="px-4 pt-4 md:px-5">
      <Link to="/launchpad" className="text-sm text-t2 hover:text-pu">
        ← Launch Pad
      </Link>
      <div className="mt-4 flex items-start gap-4">
        {company.logo_url ? (
          <img
            src={company.logo_url}
            alt={company.name}
            className="h-20 w-20 rounded-3xl object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-g1 text-pu">
            <Rocket className="h-8 w-8" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-3xl text-t1">{company.name}</h1>
          {company.tagline && <p className="mt-1 text-t2">{company.tagline}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-t3">
            {company.launching_at && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {company.launching_at}
              </span>
            )}
            {creator && (
              <Link
                to="/profile/$username"
                params={{ username: creator.username }}
                className="hover:text-pu"
              >
                by @{creator.username}
              </Link>
            )}
            <Link
              to="/hashtag/$tag"
              params={{ tag: slug }}
              className="inline-flex items-center gap-1 hover:text-pu"
            >
              <Hash className="h-3 w-3" />
              {slug}
            </Link>
          </div>
        </div>
        <button
          onClick={toggleUpvote}
          className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
            upvoted
              ? "border-pu bg-pu/5 text-pu"
              : "border-g2 bg-white text-t2 hover:border-pu/40 hover:text-pu"
          }`}
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
          {count}
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {company.website && (
          <a
            href={company.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-g2 bg-white px-4 py-2 text-sm text-t1 hover:border-pu/40 hover:text-pu"
          >
            <Globe className="h-4 w-4" /> Visit website
          </a>
        )}
        {isOwner && (
          <button
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-g2 bg-white px-4 py-2 text-sm text-t1 hover:border-pu/40 hover:text-pu"
          >
            <Pencil className="h-4 w-4" /> Edit
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="mt-6 flex gap-1 border-b border-g2">
        <TabBtn
          active={tab === "about"}
          onClick={() => setTab("about")}
          icon={Rocket}
          label="About"
        />
        <TabBtn
          active={tab === "discussion"}
          onClick={() => setTab("discussion")}
          icon={MessageSquare}
          label="Discussion"
        />
        {isOwner && (
          <TabBtn
            active={tab === "analytics"}
            onClick={() => setTab("analytics")}
            icon={BarChart3}
            label="Analytics"
          />
        )}
      </div>

      <div className="mt-4">
        {tab === "about" && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {company.category && <Pill>{company.category}</Pill>}
              {company.stage && <Pill tone="amber">{company.stage}</Pill>}
              {company.city && <Pill tone="emerald">{company.city}</Pill>}
            </div>
            {company.description ? (
              <div className="surface-card p-5">
                <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-t1">
                  {company.description}
                </p>
              </div>
            ) : (
              <p className="text-sm text-t2">No description yet.</p>
            )}
          </div>
        )}
        {tab === "discussion" && <DiscussionTab slug={slug} companyName={company.name} />}
        {tab === "analytics" && isOwner && (
          <AnalyticsTab companyId={company.id} totalUpvotes={count} />
        )}
      </div>

      {isOwner && (
        <EditCompanyDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          company={company}
          onSaved={() => qc.invalidateQueries({ queryKey: ["company", slug] })}
        />
      )}
    </article>
  );
}

function TabBtn({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Rocket;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium transition-colors ${active ? "text-t1" : "text-t2 hover:text-t1"}`}
    >
      <Icon className="h-3.5 w-3.5" /> {label}
      {active && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-pu" />}
    </button>
  );
}

function Pill({
  children,
  tone = "pu",
}: {
  children: React.ReactNode;
  tone?: "pu" | "amber" | "emerald";
}) {
  const cls =
    tone === "amber"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : tone === "emerald"
        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
        : "bg-pu/5 text-pu border-pu/20";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${cls}`}
    >
      {children}
    </span>
  );
}

function DiscussionTab({ slug, companyName }: { slug: string; companyName: string }) {
  const { user } = useSession();
  const tag = slug.replace(/-/g, "");
  const { data: vaaks, isLoading } = useQuery({
    queryKey: ["company-discussion", tag, user?.id ?? null],
    queryFn: () => fetchHashtagFeed(tag, user?.id ?? null),
  });
  const launchpadInvalidateKeys = useMemo(
    () => [["company-discussion", tag, user?.id ?? undefined]],
    [tag, user?.id],
  );
  return (
    <div className="space-y-4">
      <div className="surface-card p-4">
        <p className="mb-2 text-xs text-t2">
          Tag your post with <span className="font-mono text-pu">#{tag}</span> so it shows up here.
        </p>
        <VaakComposer
          compact
          placeholder={`Share thoughts about ${companyName}…`}
          initialContent={`#${tag} `}
        />
      </div>
      {isLoading ? (
        <p className="px-5 py-8 text-center text-sm text-t2">Loading…</p>
      ) : !vaaks || vaaks.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-t2">No discussion yet. Start one.</p>
      ) : (
        <ul className="divide-y divide-g2">
          {vaaks.map((v) => (
            <VaakCard key={v.id} vaak={v} invalidateKeys={launchpadInvalidateKeys} />
          ))}
        </ul>
      )}
    </div>
  );
}

function AnalyticsTab({ companyId, totalUpvotes }: { companyId: string; totalUpvotes: number }) {
  const { data: stats, isLoading } = useQuery({
    queryKey: ["company-analytics", companyId],
    queryFn: async () => {
      const since = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
      const { data } = await supabase
        .from("company_upvotes")
        .select("created_at")
        .eq("company_id", companyId)
        .gte("created_at", since);
      const days: { date: string; count: number }[] = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
        days.push({ date: d.toISOString().slice(0, 10), count: 0 });
      }
      const idx = new Map(days.map((d, i) => [d.date, i]));
      (data ?? []).forEach((r) => {
        const key = r.created_at.slice(0, 10);
        const i = idx.get(key);
        if (i !== undefined) days[i].count++;
      });
      const last7 = days.slice(-7).reduce((a, b) => a + b.count, 0);
      return { days, last7 };
    },
  });

  const max = useMemo(() => Math.max(1, ...(stats?.days ?? []).map((d) => d.count)), [stats]);

  if (isLoading || !stats) return <p className="px-5 py-8 text-center text-sm text-t2">Loading…</p>;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Stat label="Total upvotes" value={totalUpvotes} />
        <Stat label="Last 7 days" value={stats.last7} />
      </div>
      <div className="surface-card p-5">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-t3">
          Upvotes — last 14 days
        </div>
        <div className="flex h-32 items-end gap-1.5">
          {stats.days.map((d) => (
            <div
              key={d.date}
              className="flex flex-1 flex-col items-center gap-1"
              title={`${d.date}: ${d.count}`}
            >
              <div className="flex w-full flex-1 items-end">
                <div
                  className="w-full rounded-t bg-pu/70"
                  style={{ height: `${(d.count / max) * 100}%`, minHeight: d.count > 0 ? 2 : 0 }}
                />
              </div>
              <div className="text-[9px] text-t3">{d.date.slice(8)}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="surface-card p-4">
      <div className="text-xs uppercase tracking-wider text-t3">{label}</div>
      <div className="mt-1 font-serif text-3xl text-t1">{value}</div>
    </div>
  );
}

const editSchema = z.object({
  name: z.string().trim().min(1).max(60),
  tagline: z.string().trim().max(140).optional(),
  description: z.string().trim().max(2000).optional(),
  website: z.string().url().optional().or(z.literal("")),
  logo_url: z.string().url().optional().or(z.literal("")),
  launching_at: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
  category: z.string().optional(),
  stage: z.string().optional(),
  city: z.string().optional(),
});

function EditCompanyDialog({
  open,
  onOpenChange,
  company,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  company: {
    id: string;
    name: string;
    tagline: string | null;
    description: string | null;
    website: string | null;
    logo_url: string | null;
    launching_at: string | null;
    category: string | null;
    stage: string | null;
    city: string | null;
  };
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: company.name,
    tagline: company.tagline ?? "",
    description: company.description ?? "",
    website: company.website ?? "",
    logo_url: company.logo_url ?? "",
    launching_at: company.launching_at ?? "",
    category: company.category ?? "",
    stage: company.stage ?? "",
    city: company.city ?? "",
  });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    const parsed = editSchema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setBusy(true);
    const { error } = await supabase
      .from("companies")
      .update({
        name: parsed.data.name,
        tagline: parsed.data.tagline || null,
        description: parsed.data.description || null,
        website: parsed.data.website || null,
        logo_url: parsed.data.logo_url || null,
        launching_at: parsed.data.launching_at || null,
        category: parsed.data.category || null,
        stage: parsed.data.stage || null,
        city: parsed.data.city || null,
      })
      .eq("id", company.id);
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Saved");
    onSaved();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl border-g2 sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Edit {company.name}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <Field label="Name">
            <input
              value={form.name}
              onChange={(e) => set("name")(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Tagline">
            <input
              value={form.tagline}
              onChange={(e) => set("tagline")(e.target.value)}
              maxLength={140}
              className="input"
            />
          </Field>
          <Field label="Description">
            <textarea
              value={form.description}
              onChange={(e) => set("description")(e.target.value)}
              maxLength={2000}
              rows={4}
              className="input resize-none"
            />
          </Field>
          <Field label="Website">
            <input
              value={form.website}
              onChange={(e) => set("website")(e.target.value)}
              placeholder="https://"
              className="input"
            />
          </Field>
          <Field label="Logo URL">
            <input
              value={form.logo_url}
              onChange={(e) => set("logo_url")(e.target.value)}
              placeholder="https://"
              className="input"
            />
          </Field>
          <Field label="Launching at">
            <input
              type="date"
              value={form.launching_at}
              onChange={(e) => set("launching_at")(e.target.value)}
              className="input"
            />
          </Field>
          <Field label="Category">
            <Select value={form.category} onChange={set("category")} options={CATEGORIES} />
          </Field>
          <Field label="Stage">
            <Select value={form.stage} onChange={set("stage")} options={STAGES} />
          </Field>
          <Field label="City">
            <Select value={form.city} onChange={set("city")} options={CITIES} />
          </Field>
          <button
            onClick={submit}
            disabled={busy}
            className="w-full rounded-xl bg-pu py-2.5 text-sm font-medium text-white hover:bg-pu2 disabled:opacity-60"
          >
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
        <style>{`.input{width:100%;border-radius:0.75rem;border:1px solid hsl(var(--g2,220 13% 91%));background:white;padding:0.5rem 0.75rem;font-size:0.875rem;}`}</style>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-t2">{label}</span>
      {children}
    </label>
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className="input">
      <option value="">—</option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}
