import React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Heart, MessageCircle, Repeat2, Trash2, Flag, Bookmark, Share2, Pin } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, useCallback } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "./avatar";
import { ComposerDialog } from "./composer-dialog";
import { ReportDialog } from "./report-dialog";

export type FeedVaak = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  reply_to: string | null;
  sabha_id: string | null;
  image_url: string | null;
  is_pinned?: boolean;
  author: { username: string; name: string; avatar_url: string | null } | null;
  sabha: { slug: string; name: string } | null;
  likes: number;
  replies: number;
  reposts: number;
  liked: boolean;
  reposted: boolean;
  bookmarked?: boolean;
  reposted_by?: { username: string; name: string } | null;
};

// Linkify @mentions in post content. Splits on @username tokens and renders
// the matched usernames as links to /profile/$username.
function renderContent(text: string) {
  const parts = text.split(/(@[a-zA-Z0-9_]{3,20}|#[a-zA-Z0-9_]{2,40})/g);
  return parts.map((part, i) => {
    if (part.startsWith("@") && /^@[a-zA-Z0-9_]{3,20}$/.test(part)) {
      const username = part.slice(1).toLowerCase();
      return (
        <Link
          key={i}
          to="/profile/$username"
          params={{ username }}
          onClick={(e) => e.stopPropagation()}
          className="text-pu hover:underline"
        >
          {part}
        </Link>
      );
    }
    if (part.startsWith("#") && /^#[a-zA-Z0-9_]{2,40}$/.test(part)) {
      const tag = part.slice(1).toLowerCase();
      return (
        <Link
          key={i}
          to="/hashtag/$tag"
          params={{ tag }}
          onClick={(e) => e.stopPropagation()}
          className="text-pu hover:underline"
        >
          {part}
        </Link>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

function timeAgo(iso: string) {
  try {
    return formatDistanceToNowStrict(new Date(iso))
      .replace(" seconds", "s")
      .replace(" second", "s")
      .replace(" minutes", "m")
      .replace(" minute", "m")
      .replace(" hours", "h")
      .replace(" hour", "h")
      .replace(" days", "d")
      .replace(" day", "d")
      .replace(" months", "mo")
      .replace(" month", "mo")
      .replace(" years", "y")
      .replace(" year", "y");
  } catch {
    return "";
  }
}

const DEFAULT_INVALIDATE_KEYS = [["feed"]];

export const VaakCard = React.memo(
  function VaakCard({
    vaak,
    invalidateKeys = DEFAULT_INVALIDATE_KEYS,
    showThread,
  }: {
    vaak: FeedVaak;
    invalidateKeys?: (string | undefined)[][];
    showThread?: boolean;
  }) {
    const { user } = useSession();
    const qc = useQueryClient();
    const navigate = useNavigate();
    const [replyOpen, setReplyOpen] = useState(false);
    const [reportOpen, setReportOpen] = useState(false);

    const invalidate = useCallback(() => {
      invalidateKeys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
    }, [invalidateKeys, qc]);

    const like = useMutation({
      mutationFn: async () => {
        if (!user) throw new Error("Sign in to like");
        if (vaak.liked) {
          await supabase.from("likes").delete().eq("user_id", user.id).eq("post_id", vaak.id);
        } else {
          await supabase.from("likes").insert({ user_id: user.id, post_id: vaak.id });
        }
      },
      onSuccess: invalidate,
      onError: (e: Error) => toast.error(e.message),
    });

    const repost = useMutation({
      mutationFn: async () => {
        if (!user) throw new Error("Sign in to repost");
        if (vaak.reposted) {
          await supabase.from("reposts").delete().eq("user_id", user.id).eq("post_id", vaak.id);
        } else {
          await supabase.from("reposts").insert({ user_id: user.id, post_id: vaak.id });
        }
      },
      onSuccess: invalidate,
      onError: (e: Error) => toast.error(e.message),
    });

    const remove = useMutation({
      mutationFn: async () => {
        const { error } = await supabase.from("posts").delete().eq("id", vaak.id);
        if (error) throw error;
      },
      onSuccess: () => {
        toast.success("Post deleted");
        invalidate();
      },
      onError: (e: Error) => toast.error(e.message),
    });

    const bookmark = useMutation({
      mutationFn: async () => {
        if (!user) throw new Error("Sign in to bookmark");
        if (vaak.bookmarked) {
          await supabase.from("bookmarks").delete().eq("user_id", user.id).eq("post_id", vaak.id);
        } else {
          await supabase
            .from("bookmarks")
            .insert({ user_id: user.id, post_id: vaak.id, folder: "Saved" });
        }
      },
      onSuccess: () => {
        invalidate();
        qc.invalidateQueries({ queryKey: ["bookmarks"] });
      },
      onError: (e: Error) => toast.error(e.message),
    });

    const share = useCallback(
      async (e: React.MouseEvent) => {
        e.stopPropagation();
        const url = `${window.location.origin}/post/${vaak.id}`;
        const text = vaak.content.slice(0, 100);
        try {
          if (typeof navigator !== "undefined" && "share" in navigator) {
            await (navigator as any).share({ url, text, title: "vaani" });
          } else {
            await (navigator as any).clipboard.writeText(url);
            toast.success("Link copied");
          }
        } catch {
          try {
            await (navigator as any).clipboard.writeText(url);
            toast.success("Link copied");
          } catch {
            toast.error("Couldn't share");
          }
        }
      },
      [vaak.id, vaak.content],
    );

    const goThread = useCallback(
      () => navigate({ to: "/post/$id", params: { id: vaak.id } }),
      [navigate, vaak.id],
    );

    const handleAvatarClick = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
    }, []);

    const handleAuthorClick = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
    }, []);

    const handleSabhaClick = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
    }, []);

    const handleDeleteClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm("Delete this post?")) {
          remove.mutate();
        }
      },
      [remove],
    );

    const handleReportClick = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
      setReportOpen(true);
    }, []);

    const handleReplyClick = useCallback((e: React.MouseEvent) => {
      e.stopPropagation();
      setReplyOpen(true);
    }, []);

    const handleRepostClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        repost.mutate();
      },
      [repost],
    );

    const handleLikeClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        like.mutate();
      },
      [like],
    );

    const handleBookmarkClick = useCallback(
      (e: React.MouseEvent) => {
        e.stopPropagation();
        bookmark.mutate();
      },
      [bookmark],
    );

    return (
      <article
        className="group cursor-pointer border-b border-g2 px-4 py-4 transition-colors hover:bg-g1/40 md:px-5"
        onClick={goThread}
      >
        {vaak.is_pinned && (
          <div className="mb-2 flex items-center gap-1.5 pl-12 text-xs text-t2">
            <Pin className="h-3.5 w-3.5" />
            <span>Pinned post</span>
          </div>
        )}
        {vaak.reposted_by && (
          <div className="mb-2 flex items-center gap-2 pl-12 text-xs text-t2">
            <Repeat2 className="h-3.5 w-3.5" />
            <span>@{vaak.reposted_by.username} reposted</span>
          </div>
        )}
        <div className="flex gap-3">
          {vaak.author && (
            <Link
              to="/profile/$username"
              params={{ username: vaak.author.username }}
              onClick={handleAvatarClick}
              className="shrink-0"
            >
              <Avatar
                src={vaak.author.avatar_url}
                username={vaak.author.username}
                name={vaak.author.name}
                size={44}
              />
            </Link>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-sm">
              {vaak.author && (
                <Link
                  to="/profile/$username"
                  params={{ username: vaak.author.username }}
                  onClick={handleAuthorClick}
                  className="truncate font-medium text-t1 hover:underline"
                >
                  {vaak.author.name}
                </Link>
              )}
              <span className="truncate text-t2">@{vaak.author?.username}</span>
              <span className="text-t3">·</span>
              <span className="shrink-0 text-t2">{timeAgo(vaak.created_at)}</span>
              {vaak.sabha && (
                <>
                  <span className="text-t3">·</span>
                  <Link
                    to="/communities/$slug"
                    params={{ slug: vaak.sabha.slug }}
                    onClick={handleSabhaClick}
                    className="truncate text-pu hover:underline"
                  >
                    {vaak.sabha.name}
                  </Link>
                </>
              )}
              {user?.id === vaak.user_id ? (
                <button
                  onClick={handleDeleteClick}
                  className="ml-auto rounded-lg p-1.5 text-t3 opacity-0 transition-opacity hover:bg-g1 hover:text-destructive group-hover:opacity-100"
                  title="Delete"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ) : user ? (
                <button
                  onClick={handleReportClick}
                  className="ml-auto rounded-lg p-1.5 text-t3 opacity-0 transition-opacity hover:bg-g1 hover:text-destructive group-hover:opacity-100"
                  title="Report"
                >
                  <Flag className="h-4 w-4" />
                </button>
              ) : null}
            </div>
            <p className="mt-1 whitespace-pre-wrap break-words text-[15.5px] leading-snug text-t1">
              {renderContent(vaak.content)}
            </p>
            {vaak.image_url && (
              <div className="mt-3 overflow-hidden rounded-2xl border border-g2">
                <img
                  src={vaak.image_url}
                  alt="Post attachment"
                  loading="lazy"
                  className="max-h-[520px] w-full object-cover"
                  onClick={handleAvatarClick}
                />
              </div>
            )}
            <div className="mt-3 flex items-center gap-1 text-t2">
              <ActionButton
                icon={MessageCircle}
                count={vaak.replies}
                onClick={handleReplyClick}
                hoverClass="hover:bg-pu/10 hover:text-pu"
              />
              <ActionButton
                icon={Repeat2}
                count={vaak.reposts}
                active={vaak.reposted}
                activeClass="text-orange"
                onClick={handleRepostClick}
                hoverClass="hover:bg-orange/10 hover:text-orange"
              />
              <ActionButton
                icon={Heart}
                count={vaak.likes}
                active={vaak.liked}
                activeClass="text-pu fill-pu"
                filled={vaak.liked}
                onClick={handleLikeClick}
                hoverClass="hover:bg-pu/10 hover:text-pu"
              />
              <ActionButton
                icon={Bookmark}
                count={0}
                active={!!vaak.bookmarked}
                activeClass="text-pu fill-pu"
                filled={!!vaak.bookmarked}
                onClick={handleBookmarkClick}
                hoverClass="hover:bg-pu/10 hover:text-pu"
              />
              <ActionButton
                icon={Share2}
                count={0}
                onClick={share}
                hoverClass="hover:bg-pu/10 hover:text-pu"
              />
            </div>
            {showThread && <span className="sr-only">Open thread</span>}
          </div>
        </div>
        <ComposerDialog open={replyOpen} onOpenChange={setReplyOpen} replyTo={vaak.id} />
        <ReportDialog
          open={reportOpen}
          onOpenChange={setReportOpen}
          targetType="post"
          targetId={vaak.id}
        />
      </article>
    );
  },
  (prevProps, nextProps) => {
    // Structural comparison for React.memo
    if (prevProps.showThread !== nextProps.showThread) return false;

    // Compare vaak object properties
    const p = prevProps.vaak;
    const n = nextProps.vaak;
    if (p.id !== n.id) return false;
    if (p.content !== n.content) return false;
    if (p.created_at !== n.created_at) return false;
    if (p.user_id !== n.user_id) return false;
    if (p.reply_to !== n.reply_to) return false;
    if (p.sabha_id !== n.sabha_id) return false;
    if (p.image_url !== n.image_url) return false;
    if (p.is_pinned !== n.is_pinned) return false;
    if (p.likes !== n.likes) return false;
    if (p.replies !== n.replies) return false;
    if (p.reposts !== n.reposts) return false;
    if (p.liked !== n.liked) return false;
    if (p.reposted !== n.reposted) return false;
    if (p.bookmarked !== n.bookmarked) return false;

    // Compare author sub-object
    if (p.author?.username !== n.author?.username) return false;
    if (p.author?.name !== n.author?.name) return false;
    if (p.author?.avatar_url !== n.author?.avatar_url) return false;

    // Compare sabha sub-object
    if (p.sabha?.slug !== n.sabha?.slug) return false;
    if (p.sabha?.name !== n.sabha?.name) return false;

    // Compare reposted_by sub-object
    if (p.reposted_by?.username !== n.reposted_by?.username) return false;
    if (p.reposted_by?.name !== n.reposted_by?.name) return false;

    // Compare invalidateKeys arrays
    const prevKeys = prevProps.invalidateKeys || DEFAULT_INVALIDATE_KEYS;
    const nextKeys = nextProps.invalidateKeys || DEFAULT_INVALIDATE_KEYS;
    if (prevKeys.length !== nextKeys.length) return false;
    for (let i = 0; i < prevKeys.length; i++) {
      const pk = prevKeys[i];
      const nk = nextKeys[i];
      if (pk.length !== nk.length) return false;
      for (let j = 0; j < pk.length; j++) {
        if (pk[j] !== nk[j]) return false;
      }
    }

    return true;
  },
);

VaakCard.displayName = "VaakCard";

const ActionButton = React.memo(function ActionButton({
  icon: Icon,
  count,
  onClick,
  active,
  activeClass = "",
  filled,
  hoverClass = "",
}: {
  icon: React.ElementType;
  count: number;
  onClick: (e: React.MouseEvent) => void;
  active?: boolean;
  activeClass?: string;
  filled?: boolean;
  hoverClass?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs transition-colors ${hoverClass} ${active ? activeClass : ""}`}
    >
      <Icon className="h-4 w-4" fill={filled ? "currentColor" : "none"} />
      <span className="tabular-nums">{count > 0 ? count : ""}</span>
    </button>
  );
});

ActionButton.displayName = "ActionButton";
