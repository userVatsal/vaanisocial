import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";

export function FollowButton({ targetId }: { targetId: string }) {
  const { user } = useSession();
  const qc = useQueryClient();

  const { data: isFollowing } = useQuery({
    queryKey: ["is-following", user?.id, targetId],
    enabled: !!user && user.id !== targetId,
    queryFn: async () => {
      const { data } = await supabase
        .from("follows")
        .select("id")
        .eq("follower_id", user!.id)
        .eq("following_id", targetId)
        .maybeSingle();
      return !!data;
    },
  });

  const m = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in");
      if (isFollowing) {
        const { error } = await supabase
          .from("follows")
          .delete()
          .eq("follower_id", user.id)
          .eq("following_id", targetId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("follows")
          .insert({ follower_id: user.id, following_id: targetId });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["is-following", user?.id, targetId] });
      qc.invalidateQueries({ queryKey: ["profile-counts"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user || user.id === targetId) return null;

  return (
    <button
      onClick={() => m.mutate()}
      disabled={m.isPending}
      className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 ${
        isFollowing
          ? "border border-g2 bg-white text-t1 hover:bg-g1"
          : "bg-pu text-white hover:bg-pu2"
      }`}
    >
      {isFollowing ? "Following" : "Follow"}
    </button>
  );
}
