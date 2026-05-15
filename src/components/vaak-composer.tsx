import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "./avatar";

const MAX = 280;

type Props = {
  placeholder?: string;
  replyTo?: string;
  sabhaId?: string;
  autoFocus?: boolean;
  onPosted?: () => void;
  compact?: boolean;
};

export function VaakComposer({
  placeholder = "What's happening, Bharat?",
  replyTo,
  sabhaId,
  autoFocus,
  onPosted,
  compact,
}: Props) {
  const { user } = useSession();
  const [content, setContent] = useState("");
  const qc = useQueryClient();

  const post = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in to post");
      const trimmed = content.trim();
      if (!trimmed) throw new Error("Write something first");
      if (trimmed.length > MAX) throw new Error(`${trimmed.length}/${MAX} characters`);
      const { error } = await supabase.from("posts").insert({
        user_id: user.id,
        content: trimmed,
        reply_to: replyTo ?? null,
        sabha_id: sabhaId ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setContent("");
      qc.invalidateQueries({ queryKey: ["feed"] });
      qc.invalidateQueries({ queryKey: ["thread", replyTo] });
      qc.invalidateQueries({ queryKey: ["sabha-feed", sabhaId] });
      qc.invalidateQueries({ queryKey: ["profile-vaaks"] });
      onPosted?.();
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user) return null;

  const remaining = MAX - content.length;
  const over = remaining < 0;
  const ringColor =
    remaining < 20 ? (over ? "text-destructive" : "text-orange") : "text-t3";

  return (
    <div className={`flex gap-3 ${compact ? "" : "surface-card p-4 shadow-soft"}`}>
      <Avatar
        src={user.user_metadata?.avatar_url}
        username={user.user_metadata?.username}
        name={user.user_metadata?.name || user.email}
        size={44}
      />
      <div className="min-w-0 flex-1">
        <textarea
          autoFocus={autoFocus}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={placeholder}
          rows={compact ? 2 : 3}
          className="w-full resize-none border-0 bg-transparent text-[17px] leading-snug text-t1 placeholder:text-t3 focus:outline-none"
        />
        <div className="mt-2 flex items-center justify-between">
          <span className={`text-xs tabular-nums ${ringColor}`}>
            {content.length}/{MAX}
          </span>
          <button
            disabled={post.isPending || over || content.trim().length === 0}
            onClick={() => post.mutate()}
            className="rounded-xl bg-pu px-5 py-2 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {post.isPending ? "Posting…" : replyTo ? "Reply" : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
}
