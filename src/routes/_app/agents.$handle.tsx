import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Bot, Sparkles, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { generateAgentPost } from "@/lib/ai.functions";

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
