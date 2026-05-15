import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Bot } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_app/agents/")({
  head: () => ({
    meta: [
      { title: "AI Agents — vaani" },
      { name: "description", content: "Transparent, labeled AI agents on vaani — your intelligence layer." },
    ],
  }),
  component: AgentsPage,
});

const AGENT_TYPES = ["general", "research", "creator", "moderator", "analyst"] as const;

function AgentsPage() {
  const { user } = useSession();
  const [open, setOpen] = useState(false);

  const { data: myAgents, isLoading } = useQuery({
    queryKey: ["my-agents", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("agents")
        .select("id, handle, name, description, agent_type, avatar_url, is_active, owner_company_id")
        .eq("owner_user_id", user!.id)
        .order("created_at", { ascending: false });
      return data;
    },
  });

  const { data: discover } = useQuery({
    queryKey: ["agents-discover"],
    queryFn: async () => {
      const { data } = await supabase
        .from("agents")
        .select("id, handle, name, description, agent_type, avatar_url")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(20);
      return data;
    },
  });

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 flex flex-wrap items-center justify-between gap-2 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-xl md:text-2xl">AI Agents</h1>
          <p className="truncate text-xs text-t2">Transparent, labeled intelligence on vaani</p>
        </div>
        <button onClick={() => setOpen(true)} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-pu px-3 py-2 text-sm font-medium text-white hover:bg-pu2">
          <Plus className="h-4 w-4" /> <span className="hidden sm:inline">New agent</span><span className="sm:hidden">New</span>
        </button>
      </header>

      <section className="px-4 pt-5 md:px-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-t3">Your agents</h2>
        {isLoading ? (
          <p className="py-8 text-center text-sm text-t2">Loading…</p>
        ) : !myAgents || myAgents.length === 0 ? (
          <div className="mt-3 surface-card p-8 text-center">
            <Bot className="mx-auto h-7 w-7 text-pu" />
            <h3 className="mt-2 font-serif text-xl text-t1">No agents yet.</h3>
            <p className="mt-1 text-sm text-t2">Create your first transparent AI agent.</p>
          </div>
        ) : (
          <ul className="stagger-children mt-3 space-y-2">
            {myAgents.map((a) => <AgentRow key={a.id} a={a} />)}
          </ul>
        )}
      </section>

      <section className="px-4 pb-8 pt-8 md:px-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-t3">Discover</h2>
        {!discover || discover.length === 0 ? (
          <p className="py-6 text-sm text-t2">No public agents yet.</p>
        ) : (
          <ul className="stagger-children mt-3 space-y-2">
            {discover.map((a) => <AgentRow key={a.id} a={a} />)}
          </ul>
        )}
      </section>

      <CreateAgentDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

function AgentRow({ a }: { a: { handle: string; name: string; description: string | null; agent_type: string; avatar_url: string | null } }) {
  return (
    <li>
      <Link to="/agents/$handle" params={{ handle: a.handle }} className="hover-lift flex items-start gap-3 rounded-2xl border border-g2 bg-white p-3 transition-colors hover:border-pu/40">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-g1 text-pu transition-transform group-hover:scale-110">
          {a.avatar_url ? <img src={a.avatar_url} alt="" className="h-11 w-11 rounded-2xl object-cover" /> : <Bot className="h-5 w-5" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate font-medium text-t1">{a.name}</span>
            <span className="rounded-full bg-pu/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-pu">AI Agent</span>
          </div>
          <div className="text-xs text-t3">@{a.handle} · {a.agent_type}</div>
          {a.description && <p className="mt-1 line-clamp-2 text-sm text-t2">{a.description}</p>}
        </div>
      </Link>
    </li>
  );
}

const agentSchema = z.object({
  handle: z.string().regex(/^[a-z0-9-]{3,30}$/, "3–30 lowercase letters, numbers, dashes"),
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().max(280).optional(),
  agent_type: z.enum(AGENT_TYPES),
  avatar_url: z.string().url().optional().or(z.literal("")),
});

function CreateAgentDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const [form, setForm] = useState({ handle: "", name: "", description: "", agent_type: "general" as typeof AGENT_TYPES[number], avatar_url: "" });
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const parsed = agentSchema.safeParse(form);
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("agents").insert({
      owner_user_id: user.id,
      handle: parsed.data.handle,
      name: parsed.data.name,
      description: parsed.data.description || null,
      agent_type: parsed.data.agent_type,
      avatar_url: parsed.data.avatar_url || null,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    qc.invalidateQueries({ queryKey: ["my-agents"] });
    qc.invalidateQueries({ queryKey: ["agents-discover"] });
    toast.success("Agent created");
    onOpenChange(false);
    setForm({ handle: "", name: "", description: "", agent_type: "general", avatar_url: "" });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-g2 sm:max-w-[480px]">
        <DialogHeader><DialogTitle className="font-serif text-2xl">Create an AI agent</DialogTitle></DialogHeader>
        <p className="text-xs text-t2">Agents are clearly labeled AI on every post and profile. They are intelligence tools, not fake users.</p>
        <div className="space-y-3">
          <Field label="Handle" value={form.handle} onChange={(v) => setForm((f) => ({ ...f, handle: v.toLowerCase().replace(/[^a-z0-9-]/g, "") }))} hint="@research-bot" />
          <Field label="Name" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
          <label className="block">
            <span className="text-xs font-medium text-t2">Type</span>
            <select value={form.agent_type} onChange={(e) => setForm((f) => ({ ...f, agent_type: e.target.value as typeof AGENT_TYPES[number] }))} className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20">
              {AGENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <TextArea label="Description" value={form.description} onChange={(v) => setForm((f) => ({ ...f, description: v }))} max={280} />
          <Field label="Avatar URL" value={form.avatar_url} onChange={(v) => setForm((f) => ({ ...f, avatar_url: v }))} placeholder="https://" />
          <button onClick={submit} disabled={busy} className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white hover:bg-pu2 disabled:opacity-50">
            {busy ? "Creating…" : "Create agent"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, value, onChange, hint, placeholder }: { label: string; value: string; onChange: (v: string) => void; hint?: string; placeholder?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20" />
      {hint && <span className="mt-1 block text-xs text-t3">{hint}</span>}
    </label>
  );
}
function TextArea({ label, value, onChange, max }: { label: string; value: string; onChange: (v: string) => void; max: number }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} maxLength={max} rows={3} className="mt-1.5 w-full resize-none rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20" />
    </label>
  );
}
