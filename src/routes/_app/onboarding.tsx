import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Sparkles, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Avatar } from "@/components/avatar";

const MIN_FOLLOWS = 3;

export const Route = createFileRoute("/_app/onboarding")({
  head: () => ({ meta: [{ title: "Welcome to vaani" }] }),
  component: Onboarding,
});

type Suggested = {
  id: string;
  username: string;
  name: string;
  avatar_url: string | null;
  bio: string | null;
};

function Onboarding() {
  const { user } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);

  const [step, setStep] = useState<1 | 2>(1);
  const [interests, setInterests] = useState<Set<string>>(new Set());
  const [language, setLanguage] = useState<string>("en");

  const { data: people, isLoading } = useQuery({
    queryKey: ["onboarding-suggestions", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, username, name, avatar_url, bio, follower_count")
        .neq("id", user!.id)
        .order("follower_count", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(24);
      return (data ?? []) as Suggested[];
    },
  });

  // If the user is already onboarded, skip ahead.
  useEffect(() => {
    if (!user) return;
    supabase
      .from("profiles")
      .select("onboarded_at")
      .eq("id", user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.onboarded_at) navigate({ to: "/home" });
      });
  }, [user, navigate]);

  const toggle = (id: string) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const finish = async () => {
    if (!user) return;
    setSaving(true);
    const rows = Array.from(picked).map((following_id) => ({
      follower_id: user.id,
      following_id,
    }));
    if (rows.length > 0) {
      const { error } = await supabase.from("follows").insert(rows);
      if (error && !/duplicate/i.test(error.message)) {
        setSaving(false);
        toast.error(error.message);
        return;
      }
    }
    await supabase
      .from("profiles")
      .update({ onboarded_at: new Date().toISOString() })
      .eq("id", user.id);
    queryClient.setQueryData(["onboarded", user.id], true);
    toast.success("Welcome to vaani 🎉");
    navigate({ to: "/home" });
  };

  const skip = async () => {
    if (!user) return;
    setSaving(true);
    await supabase
      .from("profiles")
      .update({ onboarded_at: new Date().toISOString() })
      .eq("id", user.id);
    queryClient.setQueryData(["onboarded", user.id], true);
    navigate({ to: "/home" });
  };

  const requiredFollows = Math.min(MIN_FOLLOWS, people?.length ?? MIN_FOLLOWS);
  const canFinish = picked.size >= requiredFollows && requiredFollows > 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 md:px-5 md:py-12">
      {saving && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-page/70 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-g2 bg-white px-6 py-5 shadow-soft">
            <Loader2 className="h-6 w-6 animate-spin text-pu" />
            <p className="text-sm text-t2">Setting up your feed…</p>
          </div>
        </div>
      )}
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-g2 bg-white px-3 py-1 text-xs font-medium text-pu">
          <Sparkles className="h-3.5 w-3.5" /> Welcome
        </span>
        <h1 className="mt-3 font-serif text-3xl text-t1 md:text-4xl">
          Follow a few voices to start.
        </h1>
        <p className="mt-2 text-[15px] text-t2">
          {requiredFollows > 0
            ? `Pick at least ${requiredFollows} to make your feed feel like home. You can always change this later.`
            : "You're early — pick whoever interests you, or jump right in."}
        </p>
      </div>

      <div className="mt-8 grid gap-3">
        {isLoading ? (
          <p className="text-center text-sm text-t2">Loading suggestions…</p>
        ) : !people || people.length === 0 ? (
          <p className="text-center text-sm text-t2">
            No suggestions yet — you may be the first one here!
          </p>
        ) : (
          people.map((p) => {
            const isPicked = picked.has(p.id);
            return (
              <button
                key={p.id}
                onClick={() => toggle(p.id)}
                className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-colors ${
                  isPicked
                    ? "border-pu bg-pu/5"
                    : "border-g2 bg-white hover:bg-g1"
                }`}
              >
                <Avatar src={p.avatar_url} username={p.username} name={p.name} size={44} />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-medium text-t1">
                    {p.name}
                  </div>
                  <div className="truncate text-xs text-t2">@{p.username}</div>
                  {p.bio && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-t2">{p.bio}</p>
                  )}
                </div>
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                    isPicked
                      ? "border-pu bg-pu text-white"
                      : "border-g2 bg-white text-t3"
                  }`}
                >
                  {isPicked && <Check className="h-4 w-4" />}
                </span>
              </button>
            );
          })
        )}
      </div>

      <div className="sticky bottom-4 mt-8 flex items-center justify-between gap-3 rounded-2xl border border-g2 bg-white/90 p-3 shadow-soft backdrop-blur">
        <button
          onClick={skip}
          disabled={saving}
          className="text-sm font-medium text-t2 hover:text-t1 disabled:opacity-50"
        >
          {saving ? "One sec…" : "Skip for now"}
        </button>
        <div className="flex items-center gap-3">
          <span className="text-xs text-t2 tabular-nums">
            {picked.size}/{requiredFollows || "—"} picked
          </span>
          <button
            onClick={finish}
            disabled={!canFinish || saving}
            className="rounded-xl bg-pu px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-pu2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Saving…" : "Enter vaani"}
          </button>
        </div>
      </div>
    </div>
  );
}
