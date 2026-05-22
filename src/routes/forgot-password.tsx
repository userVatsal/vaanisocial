import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — vaani" },
      { name: "description", content: "Send yourself a reset link to recover your vaani account." },
      { property: "og:title", content: "Reset your password — vaani" },
      { property: "og:description", content: "Send yourself a reset link to recover your vaani account." },
      { property: "og:url", content: "https://vaani.life/forgot-password" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/forgot-password" }],
  }),
  component: ForgotPassword,
});

const schema = z.object({ email: z.string().trim().email().max(255) });

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ email });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    setSent(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="block text-center font-serif text-4xl text-t1">vaani</Link>
        <p className="mt-1 text-center text-sm text-t2">Reset your password.</p>

        {sent ? (
          <div className="surface-card mt-8 p-6 text-center shadow-soft">
            <h2 className="font-serif text-xl text-t1">Check your inbox</h2>
            <p className="mt-2 text-sm text-t2">
              We&rsquo;ve sent a reset link to <b className="text-t1">{email}</b>.
              The link is valid for 1 hour.
            </p>
            <Link to="/login" className="mt-5 inline-block text-sm font-medium text-pu hover:underline">
              Back to sign in
            </Link>
          </div>
        ) : (
          <form onSubmit={submit} className="surface-card mt-8 space-y-4 p-6 shadow-soft">
            <label className="block">
              <span className="text-xs font-medium text-t2">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-3 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
              />
            </label>
            <button
              disabled={loading}
              className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2 disabled:opacity-50"
            >
              {loading ? "Sending…" : "Send reset link"}
            </button>
            <p className="text-center text-sm text-t2">
              Remembered it?{" "}
              <Link to="/login" className="font-medium text-pu hover:underline">Back to sign in</Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
