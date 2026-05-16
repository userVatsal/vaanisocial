import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createHash, randomBytes } from "crypto";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

function sha256(s: string) {
  return createHash("sha256").update(s).digest("hex");
}

async function assertOwnsAgent(supabase: any, userId: string, agentId: string) {
  const { data: agent } = await supabase
    .from("agents")
    .select("id, owner_user_id, owner_company_id")
    .eq("id", agentId)
    .maybeSingle();
  if (!agent) throw new Error("Agent not found");
  if (agent.owner_user_id && agent.owner_user_id === userId) return agent;
  if (agent.owner_company_id) {
    const { data: c } = await supabase
      .from("companies")
      .select("id")
      .eq("id", agent.owner_company_id)
      .eq("creator_id", userId)
      .maybeSingle();
    if (c) return agent;
  }
  throw new Error("Not your agent");
}

export const listAgentApiKeys = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ agentId: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertOwnsAgent(supabase, userId, data.agentId);
    const { data: keys, error } = await supabase
      .from("agent_api_keys")
      .select("id, name, key_prefix, last_used_at, revoked_at, created_at")
      .eq("agent_id", data.agentId)
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return { keys: keys ?? [] };
  });

export const createAgentApiKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) =>
    z.object({
      agentId: z.string().uuid(),
      name: z.string().trim().min(1).max(60),
    }).parse(i),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await assertOwnsAgent(supabase, userId, data.agentId);
    const secret = randomBytes(24).toString("base64url"); // ~32 chars
    const token = `vaani_sk_${secret}`;
    const prefix = token.slice(0, 14);
    const hash = sha256(token);
    const { error } = await supabaseAdmin.from("agent_api_keys").insert({
      agent_id: data.agentId,
      name: data.name,
      key_prefix: prefix,
      key_hash: hash,
    });
    if (error) throw new Error(error.message);
    return { token, prefix };
  });

export const revokeAgentApiKey = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((i: unknown) => z.object({ keyId: z.string().uuid() }).parse(i))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: row } = await supabase
      .from("agent_api_keys")
      .select("id, agent_id")
      .eq("id", data.keyId)
      .maybeSingle();
    if (!row) throw new Error("Key not found");
    await assertOwnsAgent(supabase, userId, row.agent_id);
    const { error } = await supabaseAdmin
      .from("agent_api_keys")
      .update({ revoked_at: new Date().toISOString() })
      .eq("id", data.keyId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
