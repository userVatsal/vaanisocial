import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { ImagePlus, X, Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { improveDraft } from "@/lib/ai.functions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar } from "./avatar";

const MAX = 280;
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4MB

type Props = {
  placeholder?: string;
  replyTo?: string;
  sabhaId?: string;
  autoFocus?: boolean;
  onPosted?: () => void;
  compact?: boolean;
  initialContent?: string;
};

export function VaakComposer({
  placeholder = "What's happening, Bharat?",
  replyTo,
  sabhaId,
  autoFocus,
  onPosted,
  compact,
  initialContent = "",
}: Props) {
  const { user } = useSession();
  const [content, setContent] = useState(initialContent);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const qc = useQueryClient();
  const aiImprove = useServerFn(improveDraft);

  const runAi = async (mode: "improve" | "expand" | "shorten") => {
    const text = content.trim();
    if (!text) {
      toast.error("Write something first");
      return;
    }
    setAiBusy(true);
    try {
      const { text: out } = await aiImprove({ data: { text, mode } });
      setContent(out);
      toast.success("Updated with AI");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setAiBusy(false);
    }
  };

  const onPickFile = (f: File) => {
    if (!f.type.startsWith("image/")) {
      toast.error("Please pick an image file");
      return;
    }
    if (f.size > MAX_IMAGE_BYTES) {
      toast.error("Image must be under 4MB");
      return;
    }
    setImageFile(f);
    setImagePreview(URL.createObjectURL(f));
  };

  const clearImage = () => {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const post = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in to post");
      const trimmed = content.trim();
      if (!trimmed && !imageFile) throw new Error("Write something or attach an image");
      if (trimmed.length > MAX) throw new Error(`${trimmed.length}/${MAX} characters`);

      let image_url: string | null = null;
      if (imageFile) {
        setUploading(true);
        const ext = imageFile.name.split(".").pop()?.toLowerCase() || "png";
        const path = `${user.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("post-images")
          .upload(path, imageFile, { contentType: imageFile.type });
        setUploading(false);
        if (upErr) throw upErr;
        const { data } = supabase.storage.from("post-images").getPublicUrl(path);
        image_url = data.publicUrl;
      }

      const { error } = await supabase.from("posts").insert({
        user_id: user.id,
        content: trimmed,
        reply_to: replyTo ?? null,
        sabha_id: sabhaId ?? null,
        image_url,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setContent("");
      clearImage();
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

  const busy = post.isPending || uploading;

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

        {imagePreview && (
          <div className="relative mt-2 inline-block">
            <img
              src={imagePreview}
              alt="Attachment preview"
              className="max-h-64 rounded-2xl border border-g2 object-cover"
            />
            <button
              type="button"
              onClick={clearImage}
              className="absolute right-2 top-2 rounded-full bg-t1/80 p-1 text-white hover:bg-t1"
              aria-label="Remove image"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) onPickFile(f);
          }}
        />

        <div className="mt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={busy || aiBusy}
              className="rounded-full p-2 text-pu transition-colors hover:bg-pu/10 disabled:opacity-40"
              title="Add image"
              aria-label="Add image"
            >
              <ImagePlus className="h-4 w-4" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  disabled={busy || aiBusy}
                  className="rounded-full p-2 text-pu transition-colors hover:bg-pu/10 disabled:opacity-40"
                  title="Improve with AI"
                  aria-label="Improve with AI"
                >
                  {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                <DropdownMenuItem onClick={() => runAi("improve")}>✨ Improve</DropdownMenuItem>
                <DropdownMenuItem onClick={() => runAi("expand")}>📝 Expand</DropdownMenuItem>
                <DropdownMenuItem onClick={() => runAi("shorten")}>✂️ Shorten</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <span className={`text-xs tabular-nums ${ringColor}`}>
              {content.length}/{MAX}
            </span>
          </div>
          <button
            disabled={busy || over || (content.trim().length === 0 && !imageFile)}
            onClick={() => post.mutate()}
            className="rounded-xl bg-pu px-5 py-2 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {uploading ? "Uploading…" : post.isPending ? "Posting…" : replyTo ? "Reply" : "Post"}
          </button>
        </div>
      </div>
    </div>
  );
}
