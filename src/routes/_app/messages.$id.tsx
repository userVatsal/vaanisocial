import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "@/components/avatar";

export const Route = createFileRoute("/_app/messages/$id")({
  head: () => ({ meta: [{ title: "Chat — vaani" }] }),
  component: ThreadPage,
});

type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  read_at: string | null;
  created_at: string;
};

function ThreadPage() {
  const { id } = Route.useParams();
  const { user } = useSession();
  const qc = useQueryClient();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const { data: conv } = useQuery({
    queryKey: ["conversation", id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("conversations")
        .select("id, user_a, user_b")
        .eq("id", id)
        .maybeSingle();
      if (!data || !user) return null;
      const otherId = data.user_a === user.id ? data.user_b : data.user_a;
      const { data: other } = await supabase
        .from("profiles")
        .select("id, username, name, avatar_url")
        .eq("id", otherId)
        .maybeSingle();
      return { ...data, other };
    },
  });

  const { data: messages } = useQuery({
    queryKey: ["messages", id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("messages")
        .select("id, conversation_id, sender_id, content, read_at, created_at")
        .eq("conversation_id", id)
        .order("created_at", { ascending: true })
        .limit(200);
      return (data ?? []) as Message[];
    },
  });

  // Realtime subscription
  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel(`dm-${id}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages", filter: `conversation_id=eq.${id}` },
        () => qc.invalidateQueries({ queryKey: ["messages", id] }),
      )
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [id, user, qc]);

  // Mark incoming as read
  useEffect(() => {
    if (!user || !messages) return;
    const unread = messages.filter((m) => m.sender_id !== user.id && !m.read_at).map((m) => m.id);
    if (unread.length === 0) return;
    supabase
      .from("messages")
      .update({ read_at: new Date().toISOString() })
      .in("id", unread)
      .then(() => qc.invalidateQueries({ queryKey: ["dm-unread-total"] }));
  }, [messages, user, qc]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    if (!user || !text.trim() || sending) return;
    setSending(true);
    const { error } = await supabase.from("messages").insert({
      conversation_id: id, sender_id: user.id, content: text.trim(),
    });
    setSending(false);
    if (error) { toast.error(error.message); return; }
    setText("");
    qc.invalidateQueries({ queryKey: ["messages", id] });
  };

  return (
    <div className="flex h-[calc(100vh-2rem)] flex-col md:h-[calc(100vh-3rem)]">
      <header className="sticky top-0 z-20 -mx-4 flex items-center gap-3 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <Link to="/messages" className="rounded-lg p-1.5 text-t2 hover:bg-g1"><ArrowLeft className="h-5 w-5" /></Link>
        {conv?.other && (
          <Link to="/profile/$username" params={{ username: conv.other.username }} className="flex min-w-0 items-center gap-2">
            <Avatar src={conv.other.avatar_url} username={conv.other.username} name={conv.other.name} size={36} />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-t1">{conv.other.name}</div>
              <div className="truncate text-xs text-t2">@{conv.other.username}</div>
            </div>
          </Link>
        )}
      </header>
      <div className="flex-1 overflow-y-auto px-4 py-4 md:px-5">
        {(messages ?? []).map((m) => {
          const mine = m.sender_id === user?.id;
          return (
            <div key={m.id} className={`mb-2 flex ${mine ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[78%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-[15px] ${mine ? "bg-pu text-white" : "bg-g1 text-t1"}`}>
                {m.content}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </div>
      <div className="sticky bottom-0 -mx-4 border-t border-g2 bg-page/95 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <div className="flex items-end gap-2">
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Write a message"
            rows={1}
            className="min-h-[44px] max-h-32 flex-1 resize-none rounded-2xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
          />
          <button
            onClick={send}
            disabled={!text.trim() || sending}
            className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-pu text-white hover:bg-pu2 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
