import { supabase } from "@/integrations/supabase/client";

export function pairKey(a: string, b: string): { user_a: string; user_b: string } {
  return a < b ? { user_a: a, user_b: b } : { user_a: b, user_b: a };
}

export async function getOrCreateConversation(meId: string, otherId: string) {
  const { user_a, user_b } = pairKey(meId, otherId);
  const existing = await supabase
    .from("conversations")
    .select("id")
    .eq("user_a", user_a)
    .eq("user_b", user_b)
    .maybeSingle();
  if (existing.data) return existing.data.id as string;
  const ins = await supabase
    .from("conversations")
    .insert({ user_a, user_b })
    .select("id")
    .single();
  if (ins.error) throw ins.error;
  return ins.data.id as string;
}

export type ConversationRow = {
  id: string;
  user_a: string;
  user_b: string;
  last_message_at: string;
  other: { id: string; username: string; name: string; avatar_url: string | null } | null;
  last_message: string | null;
  unread: number;
};

export async function fetchConversations(meId: string): Promise<ConversationRow[]> {
  const { data } = await supabase
    .from("conversations")
    .select("id, user_a, user_b, last_message_at")
    .or(`user_a.eq.${meId},user_b.eq.${meId}`)
    .order("last_message_at", { ascending: false })
    .limit(50);
  if (!data || data.length === 0) return [];
  const otherIds = data.map((c) => (c.user_a === meId ? c.user_b : c.user_a));
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, username, name, avatar_url")
    .in("id", otherIds);
  const profMap = new Map((profiles ?? []).map((p) => [p.id, p]));

  const convIds = data.map((c) => c.id);
  const { data: lastMsgs } = await supabase
    .from("messages")
    .select("conversation_id, content, created_at, sender_id, read_at")
    .in("conversation_id", convIds)
    .order("created_at", { ascending: false });

  const lastByConv = new Map<string, { content: string }>();
  const unreadByConv = new Map<string, number>();
  for (const m of lastMsgs ?? []) {
    if (!lastByConv.has(m.conversation_id)) lastByConv.set(m.conversation_id, { content: m.content });
    if (m.sender_id !== meId && !m.read_at) {
      unreadByConv.set(m.conversation_id, (unreadByConv.get(m.conversation_id) ?? 0) + 1);
    }
  }

  return data.map((c) => {
    const otherId = c.user_a === meId ? c.user_b : c.user_a;
    return {
      id: c.id,
      user_a: c.user_a,
      user_b: c.user_b,
      last_message_at: c.last_message_at,
      other: profMap.get(otherId) ?? null,
      last_message: lastByConv.get(c.id)?.content ?? null,
      unread: unreadByConv.get(c.id) ?? 0,
    };
  });
}
