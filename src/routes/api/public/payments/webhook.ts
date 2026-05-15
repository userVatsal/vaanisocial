import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import { type StripeEnv, verifyWebhook } from "@/lib/stripe.server";

let _supabase: ReturnType<typeof createClient> | null = null;
function getSupabase() {
  if (!_supabase) {
    _supabase = createClient(
      process.env.SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
    );
  }
  return _supabase;
}

function priceIdOf(item: any): string | undefined {
  return (
    item?.price?.lookup_key ||
    item?.price?.metadata?.lovable_external_id ||
    item?.price?.id
  );
}

async function applyProfilePerks(userId: string, priceId: string | undefined, env: StripeEnv, periodEnd: number | null) {
  if (!priceId) return;
  const ends = periodEnd ? new Date(periodEnd * 1000).toISOString() : null;
  const updates: Record<string, any> = {};
  if (priceId.startsWith("verified_")) updates.is_verified = true;
  if (priceId.startsWith("pro_")) updates.pro_until = ends;
  if (Object.keys(updates).length) {
    await getSupabase().from("profiles").update(updates).eq("id", userId);
  }
}

async function handleSubscriptionEvent(subscription: any, env: StripeEnv, statusOverride?: string) {
  const userId = subscription.metadata?.userId;
  if (!userId) return;
  const item = subscription.items?.data?.[0];
  const priceId = priceIdOf(item);
  const productId = item?.price?.product;
  const periodStart = item?.current_period_start ?? subscription.current_period_start;
  const periodEnd = item?.current_period_end ?? subscription.current_period_end;
  const status = statusOverride ?? subscription.status;

  await getSupabase().from("subscriptions").upsert(
    {
      user_id: userId,
      stripe_subscription_id: subscription.id,
      stripe_customer_id: subscription.customer,
      product_id: productId,
      price_id: priceId,
      status,
      current_period_start: periodStart ? new Date(periodStart * 1000).toISOString() : null,
      current_period_end: periodEnd ? new Date(periodEnd * 1000).toISOString() : null,
      cancel_at_period_end: subscription.cancel_at_period_end ?? false,
      environment: env,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_subscription_id" },
  );

  // Reflect on profile
  if (status === "canceled" || status === "unpaid") {
    if (priceId?.startsWith("verified_")) {
      await getSupabase().from("profiles").update({ is_verified: false }).eq("id", userId);
    }
    if (priceId?.startsWith("pro_")) {
      await getSupabase().from("profiles").update({ pro_until: null }).eq("id", userId);
    }
  } else {
    await applyProfilePerks(userId, priceId, env, periodEnd);
  }
}

async function handleCheckoutCompleted(session: any, env: StripeEnv) {
  if (session.mode !== "payment") return;
  const userId = session.metadata?.userId;
  const priceId = session.metadata?.price_id;
  if (!userId || !priceId) return;

  if (priceId.startsWith("credits_100_")) {
    await getSupabase().from("agent_credits").upsert(
      {
        user_id: userId,
        credits_total: 100,
        credits_used: 0,
        source: "purchase",
        stripe_session_id: session.id,
        environment: env,
      },
      { onConflict: "stripe_session_id" },
    );
  }
}

async function handleWebhook(req: Request, env: StripeEnv) {
  const event = await verifyWebhook(req, env);
  switch (event.type) {
    case "customer.subscription.created":
    case "customer.subscription.updated":
      await handleSubscriptionEvent(event.data.object, env);
      break;
    case "customer.subscription.deleted":
      await handleSubscriptionEvent(event.data.object, env, "canceled");
      break;
    case "checkout.session.completed":
      await handleCheckoutCompleted(event.data.object, env);
      break;
    default:
      console.log("Unhandled event:", event.type);
  }
}

export const Route = createFileRoute("/api/public/payments/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const rawEnv = new URL(request.url).searchParams.get("env");
        if (rawEnv !== "sandbox" && rawEnv !== "live") {
          return Response.json({ received: true, ignored: "invalid env" });
        }
        try {
          await handleWebhook(request, rawEnv);
          return Response.json({ received: true });
        } catch (e) {
          console.error("Webhook error:", e);
          return new Response("Webhook error", { status: 400 });
        }
      },
    },
  },
});
