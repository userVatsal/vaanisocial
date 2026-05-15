import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Plus, Rocket, ArrowUp, Globe } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_app/launchpad/")({
  head: () => ({
    meta: [
      { title: "Launch Pad — vaani" },
      { name: "description", content: "Discover and upvote startups launching on vaani." },
    ],
  }),
  component: LaunchPadList,
});

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 40);

type Tab = "today" | "all";

function LaunchPadList() {
  const { user } = useSession();
  const [openCreate, setOpenCreate] = useState(false);
  const [tab, setTab] = useState<Tab>("today");

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const { data: companies, isLoading } = useQuery({
    queryKey: ["companies-list", tab, today],
    queryFn: async () => {
      let q = supabase
        .from("companies")
        .select("id, slug, name, tagline, logo_url, website, launching_at, upvotes:company_upvotes(count)")
        .order("created_at", { ascending: false })
        .limit(100);
      if (tab === "today") q = q.eq("launching_at", today);
      const { data } = await q;
      return data;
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

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 flex items-center justify-between border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="font-serif text-2xl">Launch Pad</h1>
        <button
          onClick={() => setOpenCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-pu px-3.5 py-2 text-sm font-medium text-white hover:bg-pu2"
        >
          <Plus className="h-4 w-4" /> Launch
        </button>
      </header>

      <div className="-mx-4 flex gap-1 border-b border-g2 px-4 md:-mx-5 md:px-5">
        {(["today", "all"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`relative px-4 py-3 text-sm font-medium ${tab === t ? "text-t1" : "text-t2 hover:text-t1"}`}
          >
            {t === "today" ? "Launching today" : "All"}
            {tab === t && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded bg-pu" />}
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !companies || companies.length === 0 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <Rocket className="mx-auto h-8 w-8 text-pu" />
          <h3 className="mt-3 font-serif text-2xl text-t1">
            {tab === "today" ? "Nothing launching today." : "No companies yet."}
          </h3>
          <p className="mt-2 text-sm text-t2">Be the first to launch on vaani.</p>
        </div>
      ) : (
        <ul className="stagger-children divide-y divide-g2">
          {companies.map((c) => {
            const count = (c.upvotes as any)?.[0]?.count ?? 0;
            const upvoted = myUpvotes?.has(c.id);
            return (
              <li key={c.id} className="flex items-start gap-3 px-4 py-4 transition-all duration-200 hover:bg-g1/40 md:px-5">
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
                    <div className="truncate font-medium text-t1 hover:underline">{c.name}</div>
                    {c.tagline && <p className="line-clamp-2 text-sm text-t2">{c.tagline}</p>}
                    {c.website && (
                      <span className="mt-1 inline-flex items-center gap-1 text-xs text-t3">
                        <Globe className="h-3 w-3" /> {new URL(c.website).hostname.replace(/^www\./, "")}
                      </span>
                    )}
                  </Link>
                </div>
                <UpvoteButton companyId={c.id} count={count} upvoted={!!upvoted} />
              </li>
            );
          })}
        </ul>
      )}

      <CreateCompanyDialog open={openCreate} onOpenChange={setOpenCreate} />
    </>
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
  };
  return (
    <button
      onClick={toggle}
      className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all duration-200 active:scale-95 ${
        upvoted ? "border-pu bg-pu/5 text-pu scale-105" : "border-g2 bg-white text-t2 hover:border-pu/40 hover:text-pu hover:-translate-y-0.5"
      }`}
    >
      <ArrowUp className={`h-4 w-4 transition-transform ${upvoted ? "translate-y-0" : ""}`} strokeWidth={2.25} />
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
});

function CreateCompanyDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: "", slug: "", tagline: "", description: "", website: "", logo_url: "",
    launching_at: new Date().toISOString().slice(0, 10),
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
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["companies-list"] });
    toast.success("Launched 🚀");
    onOpenChange(false);
    setForm({ name: "", slug: "", tagline: "", description: "", website: "", logo_url: "", launching_at: new Date().toISOString().slice(0, 10) });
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
