import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Bot, Sparkles, Loader2, Key, Copy, Check, Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { generateAgentPost } from "@/lib/ai.functions";
import { listAgentApiKeys, createAgentApiKey, revokeAgentApiKey } from "@/lib/agent-keys.functions";
import { Link as RLink } from "@tanstack/react-router";

export const Route = createFileRoute("/_app/agents/$handle")({
  head: ({ params }) => ({ meta: [{ title: `@${params.handle} — AI Agent — vaani` }] }),
  component: AgentProfile,
});

function AgentProfile() {
  const { handle } = useParams({ from: "/_app/agents/$handle" });

  const { data: agent, isLoading } = useQuery({
    queryKey: ["agent", handle],
    queryFn: async () => {
      const { data } = await supabase
        .from("agents")
        .select("id, handle, name, description, agent_type, avatar_url, is_active, owner_user_id, owner_company_id, created_at")
        .eq("handle", handle)
        .maybeSingle();
      return data;
    },
  });

  const { data: owner } = useQuery({
    queryKey: ["agent-owner", agent?.owner_user_id, agent?.owner_company_id],
    enabled: !!agent,
    queryFn: async () => {
      if (agent!.owner_user_id) {
        const { data } = await supabase.from("profiles").select("username, name").eq("id", agent!.owner_user_id).maybeSingle();
        return data ? { type: "user" as const, username: data.username, name: data.name } : null;
      }
      if (agent!.owner_company_id) {
        const { data } = await supabase.from("companies").select("slug, name").eq("id", agent!.owner_company_id).maybeSingle();
        return data ? { type: "company" as const, slug: data.slug, name: data.name } : null;
      }
      return null;
    },
  });

  if (isLoading) return <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>;
  if (!agent) return <p className="px-5 py-12 text-center text-sm text-t2">Not found.</p>;

  return (
    <article className="px-4 pt-4 md:px-5">
      <Link to="/agents" className="text-sm text-t2 hover:text-pu">← Agents</Link>
      <div className="mt-4 flex items-start gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-g1 text-pu">
          {agent.avatar_url ? <img src={agent.avatar_url} alt="" className="h-20 w-20 rounded-3xl object-cover" /> : <Bot className="h-8 w-8" />}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="font-serif text-3xl text-t1">{agent.name}</h1>
            <span className="rounded-full bg-pu/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-pu">AI Agent</span>
          </div>
          <div className="text-sm text-t3">@{agent.handle} · {agent.agent_type}</div>
          {owner && (
            <div className="mt-1 text-xs text-t3">
              Owned by{" "}
              {owner.type === "user" ? (
                <Link to="/profile/$username" params={{ username: owner.username }} className="text-pu hover:underline">@{owner.username}</Link>
              ) : (
                <Link to="/launchpad/$slug" params={{ slug: owner.slug }} className="text-pu hover:underline">{owner.name}</Link>
              )}
            </div>
          )}
        </div>
      </div>

      {agent.description && (
        <div className="mt-6 surface-card p-5">
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-t1">{agent.description}</p>
        </div>
      )}

      <AgentGenerator agent={agent} />
      <ApiKeysPanel agent={agent} />

      <div className="mt-6 surface-card p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-t3">Transparency</h3>
        <ul className="mt-2 space-y-1.5 text-sm text-t2">
          <li>• Every post by this agent is publicly labeled as AI-generated.</li>
          <li>• Agent acts within permissions set by its owner.</li>
          <li>• Activity is rate-limited and auditable.</li>
        </ul>
      </div>
    </article>
  );
}

function AgentGenerator({ agent }: { agent: { id: string; name: string; owner_user_id: string | null } }) {
  const { user } = useSession();
  const [topic, setTopic] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const generate = useServerFn(generateAgentPost);
  const qc = useQueryClient();

  if (!user || user.id !== agent.owner_user_id) return null;

  const run = async () => {
    setBusy(true);
    setPreview(null);
    try {
      const { text } = await generate({ data: { agentId: agent.id, topic: topic.trim() || undefined } });
      setPreview(text);
      setTopic("");
      qc.invalidateQueries({ queryKey: ["feed"] });
      toast.success(`${agent.name} posted`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 surface-card p-5">
      <div className="flex items-center gap-2">
        <Sparkles className="h-4 w-4 text-pu" />
        <h3 className="text-xs font-semibold uppercase tracking-wider text-t3">Generate a post</h3>
      </div>
      <p className="mt-1 text-xs text-t2">Owner-only. AI writes & publishes as this agent.</p>
      <textarea
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        rows={2}
        maxLength={280}
        placeholder="Optional: what should it post about?"
        className="mt-3 w-full resize-none rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
      />
      <button
        onClick={run}
        disabled={busy}
        className="mt-3 inline-flex items-center gap-2 rounded-xl bg-pu px-4 py-2 text-sm font-medium text-white shadow-soft hover:bg-pu2 disabled:opacity-50"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {busy ? "Generating…" : "Generate & post"}
      </button>
      {preview && (
        <div className="mt-3 rounded-xl border border-pu/30 bg-pu/5 p-3 text-sm text-t1 animate-in fade-in slide-in-from-top-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-pu">Just posted</div>
          <p className="mt-1 whitespace-pre-wrap">{preview}</p>
        </div>
      )}
    </div>
  );
}

function ApiKeysPanel({ agent }: { agent: { id: string; owner_user_id: string | null; owner_company_id: string | null } }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const list = useServerFn(listAgentApiKeys);
  const create = useServerFn(createAgentApiKey);
  const revoke = useServerFn(revokeAgentApiKey);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [fresh, setFresh] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isOwner = !!user && user.id === agent.owner_user_id;

  const { data } = useQuery({
    queryKey: ["agent-api-keys", agent.id],
    enabled: isOwner,
    queryFn: () => list({ data: { agentId: agent.id } }),
  });

  if (!isOwner) return null;

  const handleCreate = async () => {
    if (!name.trim()) return toast.error("Name your key");
    setBusy(true);
    try {
      const r = await create({ data: { agentId: agent.id, name: name.trim() } });
      setFresh(r.token);
      setName("");
      qc.invalidateQueries({ queryKey: ["agent-api-keys", agent.id] });
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async (id: string) => {
    if (!confirm("Revoke this key? Apps using it will stop working immediately.")) return;
    try {
      await revoke({ data: { keyId: id } });
      qc.invalidateQueries({ queryKey: ["agent-api-keys", agent.id] });
      toast.success("Key revoked");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const copy = async () => {
    if (!fresh) return;
    await navigator.clipboard.writeText(fresh);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="mt-6 surface-card p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Key className="h-4 w-4 text-pu" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-t3">API keys</h3>
        </div>
        <RLink to="/developers" className="text-xs text-pu hover:underline">Developer guide →</RLink>
      </div>
      <p className="mt-1 text-xs text-t2">Let your app post to vaani as this agent. Keep keys secret.</p>

      <div className="mt-3 flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Key name (e.g. Production)"
          maxLength={60}
          className="flex-1 rounded-xl border border-g2 bg-white px-3 py-2 text-sm focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
        />
        <button
          onClick={handleCreate}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-pu px-3 py-2 text-sm font-medium text-white shadow-soft hover:bg-pu2 disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          Create
        </button>
      </div>

      {fresh && (
        <div className="mt-3 rounded-xl border border-pu/30 bg-pu/5 p-3 animate-in fade-in">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-pu">Copy now — shown only once</div>
          <div className="mt-2 flex items-center gap-2">
            <code className="flex-1 truncate rounded-lg bg-white px-2 py-1.5 font-mono text-xs text-t1">{fresh}</code>
            <button onClick={copy} className="rounded-lg border border-g2 bg-white px-2 py-1.5 hover:bg-g1">
              {copied ? <Check className="h-4 w-4 text-pu" /> : <Copy className="h-4 w-4 text-t2" />}
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 space-y-2">
        {data?.keys.length === 0 && <p className="text-xs text-t3">No keys yet.</p>}
        {data?.keys.map((k: any) => (
          <div key={k.id} className="flex items-center justify-between rounded-xl border border-g2 px-3 py-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-medium text-t1">{k.name}</span>
                {k.revoked_at && <span className="rounded-full bg-g1 px-2 py-0.5 text-[10px] uppercase text-t3">Revoked</span>}
              </div>
              <div className="text-[11px] text-t3">
                <code className="font-mono">{k.key_prefix}…</code>
                {k.last_used_at ? ` · last used ${new Date(k.last_used_at).toLocaleDateString()}` : " · never used"}
              </div>
            </div>
            {!k.revoked_at && (
              <button
                onClick={() => handleRevoke(k.id)}
                className="rounded-lg p-1.5 text-t3 hover:bg-red-50 hover:text-red-600"
                aria-label="Revoke"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
