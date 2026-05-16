import { createFileRoute, Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { MailCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";

const search = z.object({ email: z.string().email().optional() });

export const Route = createFileRoute("/verify-email")({
  validateSearch: search,
  head: () => ({ meta: [{ title: "Check your email — vaani" }] }),
  component: VerifyEmail,
});

function VerifyEmail() {
  const { email } = useSearch({ from: "/verify-email" });
  const { user, loading } = useSession();
  const navigate = useNavigate();
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (!loading && user) navigate({ to: "/home" });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const resend = async () => {
    if (!email) {
      toast.error("No email on file. Sign up again.");
      return;
    }
    setSending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    setSending(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Verification email sent");
    setCooldown(30);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-[460px] text-center">
        <Link to="/" className="block font-serif text-4xl text-t1">vaani</Link>

        <div className="surface-card mt-8 p-8 shadow-soft">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-pu/10 text-pu animate-in fade-in zoom-in-50 duration-500">
            <MailCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-5 font-serif text-2xl text-t1">Check your email</h1>
          <p className="mt-2 text-[15px] text-t2">
            We sent a verification link to{" "}
            {email ? <span className="font-medium text-t1">{email}</span> : "your inbox"}.
            Click it to activate your account.
          </p>
          <p className="mt-1 text-xs text-t3">
            Don't see it? Check spam — it can take a minute.
          </p>

          <div className="mt-6 flex flex-col gap-2">
            <button
              onClick={resend}
              disabled={sending || cooldown > 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-g2 bg-white px-5 py-2.5 text-sm font-medium text-t1 transition-colors hover:border-pu/40 hover:bg-pu/5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending && <Loader2 className="h-4 w-4 animate-spin" />}
              {cooldown > 0
                ? `Resend in ${cooldown}s`
                : sending
                  ? "Sending…"
                  : "Resend email"}
            </button>
            <Link
              to="/login"
              className="rounded-xl bg-pu px-5 py-2.5 text-sm font-medium text-white shadow-soft hover:bg-pu2"
            >
              I've verified — sign in
            </Link>
          </div>
        </div>

        <p className="mt-6 text-sm text-t2">
          Wrong email?{" "}
          <Link to="/signup" className="font-medium text-pu hover:underline">
            Sign up again
          </Link>
        </p>
      </div>
    </div>
  );
}
