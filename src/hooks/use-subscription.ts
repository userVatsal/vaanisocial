import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { getStripeEnvironment } from "@/lib/stripe";

export interface SubscriptionRow {
  product_id: string;
  price_id: string;
  status: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
}

export function useSubscription(userId: string | undefined) {
  const [subs, setSubs] = useState<SubscriptionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setSubs([]);
      setLoading(false);
      return;
    }
    const env = getStripeEnvironment();
    let mounted = true;

    const load = async () => {
      const { data } = await supabase
        .from("subscriptions")
        .select("product_id, price_id, status, current_period_end, cancel_at_period_end")
        .eq("user_id", userId)
        .eq("environment", env)
        .order("created_at", { ascending: false });
      if (mounted) {
        setSubs((data ?? []) as SubscriptionRow[]);
        setLoading(false);
      }
    };
    load();

    const channel = supabase
      .channel(`subs:${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "subscriptions", filter: `user_id=eq.${userId}` },
        () => load(),
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const isActive = (productId: string) =>
    subs.some(
      (s) =>
        s.product_id === productId &&
        ((["active", "trialing", "past_due"].includes(s.status) &&
          (!s.current_period_end || new Date(s.current_period_end) > new Date())) ||
          (s.status === "canceled" &&
            s.current_period_end &&
            new Date(s.current_period_end) > new Date())),
    );

  return {
    loading,
    subs,
    isPro: isActive("vaani_pro"),
    isVerified: isActive("vaani_verified"),
  };
}
