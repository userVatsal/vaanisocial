import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { formatDistanceToNowStrict } from "date-fns";
import { PenSquare, Search as SearchIcon } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "@/components/avatar";
import { fetchConversations } from "@/lib/dms";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_app/messages/")({
  head: () => ({ meta: [{ title: "Messages — vaani" }] }),
  component: MessagesPage,
});

function MessagesPage() {
  const { user } = useSession();
  const qc = useQueryClient();
  const [newOpen, setNewOpen] = useState(false);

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
      <header className="sticky top-0 z-20 -mx-4 flex items-center justify-between border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="font-serif text-2xl">Messages</h1>
        <button
          onClick={() => setNewOpen(true)}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-pu text-white shadow-soft hover:bg-pu2"
          title="New message"
          aria-label="New message"
        >
          <PenSquare className="h-4 w-4" />
        </button>
      </header>
      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !convs || convs.length === 0 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <h3 className="font-serif text-2xl text-t1">No conversations yet.</h3>
          <p className="mt-2 text-sm text-t2">Tap the pencil to start a new chat.</p>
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
      <NewMessageDialog open={newOpen} onOpenChange={setNewOpen} />
    </>
  );
}

function NewMessageDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [starting, setStarting] = useState(false);
  const term = q.trim();

  const { data: people } = useQuery({
    queryKey: ["new-msg-people", term],
    enabled: term.length >= 2,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, username, name, avatar_url")
        .or(`username.ilike.%${term}%,name.ilike.%${term}%`)
        .neq("id", user!.id)
        .limit(20);
      return data ?? [];
    },
  });

  const start = async (otherId: string) => {
    if (!user || starting) return;
    setStarting(true);
    try {
      const [a, b] = [user.id, otherId].sort();
      const { data: existing } = await supabase
        .from("conversations")
        .select("id")
        .eq("user_a", a).eq("user_b", b)
        .maybeSingle();
      let convId = existing?.id;
      if (!convId) {
        const { data: created, error } = await supabase
          .from("conversations")
          .insert({ user_a: a, user_b: b })
          .select("id")
          .single();
        if (error) throw error;
        convId = created.id;
      }
      onOpenChange(false);
      setQ("");
      navigate({ to: "/messages/$id", params: { id: convId! } });
    } catch (e: any) {
      toast.error(e?.message ?? "Couldn't start conversation");
    } finally {
      setStarting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New message</DialogTitle>
        </DialogHeader>
        <label className="flex items-center gap-2 rounded-2xl border border-g2 bg-white px-3 py-2">
          <SearchIcon className="h-4 w-4 text-t2" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search people"
            className="flex-1 bg-transparent text-[15px] focus:outline-none"
          />
        </label>
        <div className="max-h-80 overflow-y-auto">
          {term.length < 2 ? (
            <p className="px-2 py-6 text-center text-sm text-t2">Type a name or username.</p>
          ) : !people || people.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-t2">No people found.</p>
          ) : (
            <ul className="divide-y divide-g2">
              {people.map((p) => (
                <li key={p.id}>
                  <button
                    disabled={starting}
                    onClick={() => start(p.id)}
                    className="flex w-full items-center gap-3 px-2 py-3 text-left hover:bg-g1/40 disabled:opacity-50"
                  >
                    <Avatar src={p.avatar_url} username={p.username} name={p.name} size={40} />
                    <div className="min-w-0">
                      <div className="truncate font-medium text-t1">{p.name}</div>
                      <div className="truncate text-xs text-t2">@{p.username}</div>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
