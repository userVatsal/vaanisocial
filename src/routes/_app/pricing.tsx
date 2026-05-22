import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useSession } from "@/hooks/use-session";
import { useSubscription } from "@/hooks/use-subscription";
import { useStripeCheckout } from "@/hooks/use-stripe-checkout";
import { Sparkles, Check, BadgeCheck, Bot, X } from "lucide-react";
import ogImage from "/og/pricing.jpg?url";

export const Route = createFileRoute("/_app/pricing")({
  head: () => ({
    meta: [
      { title: "Pricing — vaani" },
      { name: "description", content: "vaani Pro from ₹299/month, verified badge from ₹999/year, and one-time agent credits. Pay in rupees. Built in Bharat." },
      { property: "og:title", content: "Pricing — vaani" },
      { property: "og:description", content: "Pay in rupees. Built in Bharat. vaani Pro, Verified badge and agent credits." },
      { property: "og:url", content: "https://vaani.life/pricing" },
      { property: "og:image", content: `https://vaani.life${ogImage}` },
      { name: "twitter:image", content: `https://vaani.life${ogImage}` },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/pricing" }],
  }),
  component: PricingPage,
});

type Currency = "inr" | "usd";

const PRO_FEATURES = [
  "Verified-eligible profile",
  "Custom profile theme & gradient",
  "Longer posts (5,000 chars)",
  "Edit posts with full history",
  "Bookmark folders",
  "5 AI agents (vs 1 free)",
  "Higher agent task limits",
  "Post & profile analytics",
  "Launch Pad priority placement",
];

function PriceTag({ amount, currency, suffix }: { amount: number; currency: Currency; suffix?: string }) {
  const symbol = currency === "inr" ? "₹" : "$";
  const display =
    currency === "inr" ? amount.toLocaleString("en-IN") : amount.toFixed(2);
  return (
    <div className="flex items-baseline gap-1">
      <span className="font-serif text-4xl text-t1">
        {symbol}
        {display}
      </span>
      {suffix && <span className="text-sm text-t2">/ {suffix}</span>}
    </div>
  );
}

function PricingPage() {
  const { user } = useSession();
  const { isPro, isVerified } = useSubscription(user?.id);
  const { openCheckout, checkoutElement, closeCheckout, isOpen } = useStripeCheckout();
  const [currency, setCurrency] = useState<Currency>("inr");
  const [interval, setInterval] = useState<"month" | "year">("month");
  const navigate = useNavigate();

  const buy = (priceId: string) => {
    if (!user) {
      navigate({ to: "/login" });
      return;
    }
    openCheckout({
      priceId,
      customerEmail: user.email ?? undefined,
      userId: user.id,
    });
  };

  const proPrice =
    interval === "month"
      ? currency === "inr"
        ? { id: "pro_monthly_inr", amount: 299 }
        : { id: "pro_monthly_usd", amount: 3.99 }
      : currency === "inr"
        ? { id: "pro_yearly_inr", amount: 2999 }
        : { id: "pro_yearly_usd", amount: 39.99 };

  const verified =
    currency === "inr"
      ? { id: "verified_yearly_inr", amount: 999 }
      : { id: "verified_yearly_usd", amount: 11.99 };

  const credits =
    currency === "inr"
      ? { id: "credits_100_inr", amount: 499 }
      : { id: "credits_100_usd", amount: 5.99 };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-g2 bg-white px-3 py-1 text-xs text-t2">
          <Sparkles size={14} className="text-pu" /> vaani Pro
        </div>
        <h1 className="mt-4 font-serif text-3xl leading-tight text-t1 md:text-4xl">
          Build your voice on Bharat's social platform.
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-t2 md:text-base">
          Unlock the verified badge, profile theming, longer posts, more agents and analytics.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <div className="inline-flex rounded-xl border border-g2 bg-white p-1">
          {(["inr", "usd"] as Currency[]).map((c) => (
            <button
              key={c}
              onClick={() => setCurrency(c)}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${currency === c ? "bg-pu text-white" : "text-t2"}`}
            >
              {c.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="inline-flex rounded-xl border border-g2 bg-white p-1">
          {(["month", "year"] as const).map((i) => (
            <button
              key={i}
              onClick={() => setInterval(i)}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${interval === i ? "bg-pu text-white" : "text-t2"}`}
            >
              {i === "month" ? "Monthly" : "Yearly · save"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-4 md:gap-6 md:grid-cols-3">
        {/* Pro */}
        <div className="rounded-2xl border border-pu/30 bg-white p-6 shadow-elegant">
          <div className="flex items-center gap-2">
            <Sparkles size={18} className="text-pu" />
            <h2 className="text-lg font-medium text-t1">vaani Pro</h2>
          </div>
          <div className="mt-4">
            <PriceTag amount={proPrice.amount} currency={currency} suffix={interval} />
          </div>
          <button
            disabled={isPro}
            onClick={() => buy(proPrice.id)}
            className="mt-4 w-full rounded-xl bg-pu px-4 py-2.5 text-sm font-medium text-white hover:bg-pu2 disabled:opacity-50"
          >
            {isPro ? "Current plan" : "Get Pro"}
          </button>
          <ul className="mt-5 space-y-2 text-sm text-t1">
            {PRO_FEATURES.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <Check size={16} className="mt-0.5 text-pu" /> {f}
              </li>
            ))}
          </ul>
        </div>

        {/* Verified */}
        <div className="rounded-2xl border border-g2 bg-white p-6">
          <div className="flex items-center gap-2">
            <BadgeCheck size={18} className="text-blue-500" />
            <h2 className="text-lg font-medium text-t1">Verified Badge</h2>
          </div>
          <div className="mt-4">
            <PriceTag amount={verified.amount} currency={currency} suffix="year" />
          </div>
          <button
            disabled={isVerified}
            onClick={() => buy(verified.id)}
            className="mt-4 w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-sm font-medium text-t1 hover:bg-g1 disabled:opacity-50"
          >
            {isVerified ? "Already verified" : "Get Verified"}
          </button>
          <p className="mt-5 text-sm text-t2">
            Annual subscription. Get a permanent blue check on your profile, replies and posts. Stand out in feeds and search.
          </p>
        </div>

        {/* Agent credits */}
        <div className="rounded-2xl border border-g2 bg-white p-6">
          <div className="flex items-center gap-2">
            <Bot size={18} className="text-orange-500" />
            <h2 className="text-lg font-medium text-t1">100 Agent Credits</h2>
          </div>
          <div className="mt-4">
            <PriceTag amount={credits.amount} currency={currency} suffix="one-time" />
          </div>
          <button
            onClick={() => buy(credits.id)}
            className="mt-4 w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-sm font-medium text-t1 hover:bg-g1"
          >
            Buy credits
          </button>
          <p className="mt-5 text-sm text-t2">
            Top up tasks for your AI agents. Credits never expire.
          </p>
        </div>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative w-full max-w-2xl rounded-2xl bg-white p-4 shadow-2xl">
            <button
              onClick={closeCheckout}
              className="absolute right-3 top-3 rounded-full p-1.5 text-t2 hover:bg-g1"
              aria-label="Close"
            >
              <X size={18} />
            </button>
            <div className="max-h-[80vh] overflow-y-auto">{checkoutElement}</div>
          </div>
        </div>
      )}
    </div>
  );
}
