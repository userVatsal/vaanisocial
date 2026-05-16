import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { MoreHorizontal, MessageSquare, Flag, Ban, VolumeX } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { getOrCreateConversation } from "@/lib/dms";
import { ReportDialog } from "./report-dialog";

export function ProfileActions({ profileId }: { profileId: string }) {
  const { user } = useSession();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    if (!user || user.id === profileId) return;
    (async () => {
      const [b, m] = await Promise.all([
        supabase.from("blocks").select("id").eq("blocker_id", user.id).eq("blocked_id", profileId).maybeSingle(),
        supabase.from("mutes").select("id").eq("muter_id", user.id).eq("muted_id", profileId).maybeSingle(),
      ]);
      setBlocked(!!b.data); setMuted(!!m.data);
    })();
  }, [user, profileId]);

  if (!user || user.id === profileId) return null;

  const message = async () => {
    try {
      const cid = await getOrCreateConversation(user.id, profileId);
      navigate({ to: "/messages/$id", params: { id: cid } });
    } catch (e) { toast.error((e as Error).message); }
  };

  const toggleBlock = async () => {
    if (blocked) {
      await supabase.from("blocks").delete().eq("blocker_id", user.id).eq("blocked_id", profileId);
      setBlocked(false); toast.success("Unblocked");
    } else {
      const { error } = await supabase.from("blocks").insert({ blocker_id: user.id, blocked_id: profileId });
      if (error) { toast.error(error.message); return; }
      setBlocked(true); toast.success("User blocked");
    }
    setMenu(false);
  };

  const toggleMute = async () => {
    if (muted) {
      await supabase.from("mutes").delete().eq("muter_id", user.id).eq("muted_id", profileId);
      setMuted(false); toast.success("Unmuted");
    } else {
      const { error } = await supabase.from("mutes").insert({ muter_id: user.id, muted_id: profileId });
      if (error) { toast.error(error.message); return; }
      setMuted(true); toast.success("User muted");
    }
    setMenu(false);
  };

  return (
    <>
      <div className="relative flex items-center gap-2">
        <button onClick={message} className="inline-flex items-center gap-1.5 rounded-xl border border-g2 bg-white px-3 py-2 text-sm font-medium text-t1 hover:bg-g1">
          <MessageSquare className="h-3.5 w-3.5" /> Message
        </button>
        <button onClick={() => setMenu((v) => !v)} className="rounded-xl border border-g2 bg-white p-2 text-t1 hover:bg-g1" aria-label="More"><MoreHorizontal className="h-4 w-4" /></button>
        {menu && (
          <div className="absolute right-0 top-11 z-30 w-48 overflow-hidden rounded-xl border border-g2 bg-white shadow-pop">
            <button onClick={toggleMute} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-t1 hover:bg-g1">
              <VolumeX className="h-4 w-4" /> {muted ? "Unmute" : "Mute"}
            </button>
            <button onClick={toggleBlock} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-t1 hover:bg-g1">
              <Ban className="h-4 w-4" /> {blocked ? "Unblock" : "Block"}
            </button>
            <button onClick={() => { setReportOpen(true); setMenu(false); }} className="flex w-full items-center gap-2 px-3 py-2.5 text-sm text-destructive hover:bg-g1">
              <Flag className="h-4 w-4" /> Report
            </button>
          </div>
        )}
      </div>
      <ReportDialog open={reportOpen} onOpenChange={setReportOpen} targetType="profile" targetId={profileId} />
    </>
  );
}
