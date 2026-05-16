import { useState } from "react";
import { toast } from "sonner";
import { Flag, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";

const REASONS = [
  "Spam",
  "Harassment or bullying",
  "Hate speech",
  "Misinformation",
  "Sexual or graphic content",
  "Other",
];

export function ReportDialog({
  open,
  onOpenChange,
  targetType,
  targetId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  targetType: "post" | "profile" | "sabha" | "company" | "agent" | "message";
  targetId: string;
}) {
  const { user } = useSession();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);
  if (!open) return null;

  const submit = async () => {
    if (!user) { toast.error("Sign in to report"); return; }
    setBusy(true);
    const { error } = await supabase.from("reports").insert({
      reporter_id: user.id, target_type: targetType, target_id: targetId, reason, details: details || null,
    });
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Report submitted. Our team will review it.");
    setDetails("");
    onOpenChange(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 md:items-center md:p-4" onClick={() => onOpenChange(false)}>
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-pop md:rounded-3xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-serif text-xl text-t1"><Flag className="h-4 w-4 text-pu" /> Report</h2>
          <button onClick={() => onOpenChange(false)} className="rounded-lg p-1.5 text-t2 hover:bg-g1"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-3">
          <label className="block text-sm text-t2">Reason</label>
          <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-g2 bg-white px-3 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20">
            {REASONS.map((r) => <option key={r}>{r}</option>)}
          </select>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Add context (optional)"
            className="w-full resize-none rounded-xl border border-g2 bg-white px-3 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => onOpenChange(false)} className="rounded-xl border border-g2 bg-white px-4 py-2 text-sm text-t1 hover:bg-g1">Cancel</button>
            <button onClick={submit} disabled={busy} className="rounded-xl bg-pu px-4 py-2 text-sm font-medium text-white hover:bg-pu2 disabled:opacity-50">{busy ? "Submitting…" : "Submit"}</button>
          </div>
        </div>
      </div>
    </div>
  );
}
