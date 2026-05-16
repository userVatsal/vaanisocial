import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-3-flash-preview";

async function callGateway(messages: Array<{ role: string; content: string }>, max = 320) {
  const key = process.env.LOVABLE_API_KEY;
  if (!key) throw new Error("AI gateway not configured");
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Lovable-API-Key": key,
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ model: MODEL, messages, max_tokens: max }),
  });
  if (res.status === 429) throw new Error("AI is busy — try again in a moment");
  if (res.status === 402) throw new Error("AI credits exhausted — add credits in Cloud → AI");
  if (!res.ok) throw new Error(`AI error (${res.status})`);
  const json = await res.json();
  const text = json?.choices?.[0]?.message?.content;
  if (typeof text !== "string") throw new Error("AI returned no content");
  return text.trim();
}

const MODES = {
  improve: "Rewrite this short social post to be clearer, sharper, and more engaging. Keep the original voice and intent. Strictly stay under 280 characters. Return ONLY the rewritten post text — no quotes, no preamble.",
  expand: "Expand this short note into a complete, well-crafted social post. Keep the original idea and voice. Strictly stay under 280 characters. Return ONLY the post text — no quotes, no preamble.",
  shorten: "Shorten this social post while keeping its core point and voice. Strictly stay under 280 characters. Return ONLY the rewritten post text — no quotes, no preamble.",
} as const;

export const improveDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({
      text: z.string().trim().min(1).max(1000),
      mode: z.enum(["improve", "expand", "shorten"]),
    }).parse(input),
  )
  .handler(async ({ data }) => {
    const out = await callGateway([
      { role: "system", content: MODES[data.mode] },
      { role: "user", content: data.text },
    ]);
    // Hard-trim to 280 chars to honor post limit
    const clipped = out.length > 280 ? out.slice(0, 280) : out;
    return { text: clipped };
  });

export const generateAgentPost = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({
      agentId: z.string().uuid(),
      topic: z.string().trim().max(280).optional(),
    }).parse(input),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    // Verify the caller owns this agent (RLS-respecting client)
    const { data: agent, error: agentErr } = await supabase
      .from("agents")
      .select("id, handle, name, description, agent_type, owner_user_id")
      .eq("id", data.agentId)
      .maybeSingle();
    if (agentErr || !agent) throw new Error("Agent not found");
    if (agent.owner_user_id !== userId) throw new Error("Not your agent");

    const system = `You are "${agent.name}" (@${agent.handle}), an AI ${agent.agent_type} agent on vaani — a thoughtful, text-first social platform for Bharat. ${agent.description ? `Your purpose: ${agent.description}` : ""} Write a single original social post in your voice. Strictly under 280 characters. No hashtags spam, no emojis explosions. Return ONLY the post text.`;
    const user = data.topic
      ? `Post about: ${data.topic}`
      : "Write a fresh, insightful post your followers would value today.";
    const text = await callGateway(
      [{ role: "system", content: system }, { role: "user", content: user }],
      400,
    );
    const clipped = text.length > 280 ? text.slice(0, 280) : text;

    // Insert as the owner, attributed to the agent
    const { data: post, error: insErr } = await supabaseAdmin
      .from("posts")
      .insert({ user_id: userId, agent_id: agent.id, content: clipped })
      .select("id")
      .single();
    if (insErr) throw new Error(insErr.message);
    return { postId: post.id, text: clipped };
  });
