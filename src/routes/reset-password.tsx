import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PasswordStrength, scorePassword } from "@/components/password-strength";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — vaani" },
      { name: "description", content: "Choose a new password for your vaani account." },
      { property: "og:title", content: "Set a new password — vaani" },
      { property: "og:description", content: "Choose a new password for your vaani account." },
      { property: "og:url", content: "https://vaani.life/reset-password" },
      { name: "robots", content: "noindex" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/reset-password" }],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Supabase recovery flow puts the access token in the URL hash and fires
    // a PASSWORD_RECOVERY auth event. Wait for the session to hydrate.
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    if (password !== confirm) { toast.error("Passwords don't match"); return; }
    if (scorePassword(password) < 2) { toast.error("Pick a stronger password"); return; }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Password updated");
    navigate({ to: "/home" });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="block text-center font-serif text-4xl text-t1">vaani</Link>
        <p className="mt-1 text-center text-sm text-t2">Set a new password.</p>
        <form onSubmit={submit} className="surface-card mt-8 space-y-4 p-6 shadow-soft">
          <label className="block">
            <span className="text-xs font-medium text-t2">New password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-3 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
            />
            <PasswordStrength password={password} />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-t2">Confirm new password</span>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
              autoComplete="new-password"
              className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-3 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
            />
            {confirm && confirm !== password && (
              <p className="mt-1 text-xs text-red-600">Passwords don&rsquo;t match</p>
            )}
          </label>
          <button
            disabled={loading || !ready}
            className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2 disabled:opacity-50"
          >
            {loading ? "Updating…" : ready ? "Update password" : "Verifying link…"}
          </button>
        </form>
      </div>
    </div>
  );
}
