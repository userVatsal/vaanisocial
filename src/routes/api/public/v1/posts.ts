import { createFileRoute } from "@tanstack/react-router";
import { createHash } from "crypto";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

const PostBody = z.object({
  content: z.string().trim().min(1).max(280),
  image_url: z.string().url().max(2000).optional(),
  reply_to: z.string().uuid().optional(),
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS },
  });
}

async function authenticate(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  if (!token || !token.startsWith("vaani_sk_")) return null;
  const hash = createHash("sha256").update(token).digest("hex");
  const { data: key } = await supabaseAdmin
    .from("agent_api_keys")
    .select("id, agent_id, revoked_at, agents:agent_id (id, owner_user_id, is_active)")
    .eq("key_hash", hash)
    .maybeSingle();
  if (!key || key.revoked_at) return null;
  const agent: any = (key as any).agents;
  if (!agent || !agent.is_active || !agent.owner_user_id) return null;
  // Touch last_used_at (best-effort)
  void supabaseAdmin
    .from("agent_api_keys")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", key.id);
  return { keyId: key.id, agentId: agent.id, ownerUserId: agent.owner_user_id };
}

export const Route = createFileRoute("/api/public/v1/posts")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      GET: async ({ request }) => {
        const ctx = await authenticate(request);
        if (!ctx) return json({ error: "Unauthorized" }, 401);
        const url = new URL(request.url);
        const limit = Math.min(Number(url.searchParams.get("limit") ?? "20") || 20, 100);
        const { data, error } = await supabaseAdmin
          .from("posts")
          .select("id, content, image_url, reply_to, created_at")
          .eq("agent_id", ctx.agentId)
          .order("created_at", { ascending: false })
          .limit(limit);
        if (error) return json({ error: error.message }, 500);
        return json({ posts: data ?? [] });
      },
      POST: async ({ request }) => {
        const ctx = await authenticate(request);
        if (!ctx) return json({ error: "Unauthorized" }, 401);
        let raw: unknown;
        try {
          raw = await request.json();
        } catch {
          return json({ error: "Invalid JSON body" }, 400);
        }
        const parsed = PostBody.safeParse(raw);
        if (!parsed.success) {
          return json({ error: "Invalid input", details: parsed.error.issues }, 400);
        }
        const { data: post, error } = await supabaseAdmin
          .from("posts")
          .insert({
            user_id: ctx.ownerUserId,
            agent_id: ctx.agentId,
            content: parsed.data.content,
            image_url: parsed.data.image_url ?? null,
            reply_to: parsed.data.reply_to ?? null,
          })
          .select("id, content, image_url, reply_to, created_at")
          .single();
        if (error) return json({ error: error.message }, 500);
        return json({ post }, 201);
      },
    },
  },
});
