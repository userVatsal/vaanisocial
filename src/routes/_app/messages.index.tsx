import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "@/components/avatar";
import { fetchConversations } from "@/lib/dms";

export const Route = createFileRoute("/_app/messages/")({
  head: () => ({ meta: [{ title: "Messages — vaani" }] }),
  component: MessagesPage,
});

function MessagesPage() {
  const { user } = useSession();
  const qc = useQueryClient();

  const { data: convs, isLoading } = useQuery({
    queryKey: ["conversations", user?.id],
    enabled: !!user,
    queryFn: () => fetchConversations(user!.id),
  });

  useEffect(() => {
    if (!user) return;
    const ch = supabase
      .channel("dm-inbox")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "messages" }, () => {
        qc.invalidateQueries({ queryKey: ["conversations"] });
        qc.invalidateQueries({ queryKey: ["dm-unread-total"] });
      })
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [user, qc]);

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="font-serif text-2xl">Messages</h1>
      </header>
      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !convs || convs.length === 0 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <h3 className="font-serif text-2xl text-t1">No conversations yet.</h3>
          <p className="mt-2 text-sm text-t2">Open someone's profile and tap “Message” to start a chat.</p>
        </div>
      ) : (
        <ul className="divide-y divide-g2">
          {convs.map((c) => (
            <li key={c.id}>
              <Link
                to="/messages/$id"
                params={{ id: c.id }}
                className={`flex items-center gap-3 px-4 py-3 md:px-5 hover:bg-g1/40 ${c.unread > 0 ? "bg-g1/30" : ""}`}
              >
                <Avatar src={c.other?.avatar_url} username={c.other?.username ?? ""} name={c.other?.name ?? ""} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-[15px] font-medium text-t1">{c.other?.name ?? "Unknown"}</span>
                    <span className="shrink-0 text-xs text-t2">
                      {formatDistanceToNowStrict(new Date(c.last_message_at), { addSuffix: true })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-t2">{c.last_message ?? "—"}</span>
                    {c.unread > 0 && (
                      <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-pu px-1.5 text-[11px] font-medium text-white">
                        {c.unread > 9 ? "9+" : c.unread}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
