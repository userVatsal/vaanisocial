import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { lovable } from "@/integrations/lovable";
import ogImage from "/og/home.jpg?url";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — vaani" },
      { name: "description", content: "Sign in to vaani, the Bharat-first social platform for meaningful conversations and communities." },
      { property: "og:title", content: "Sign in — vaani" },
      { property: "og:description", content: "Sign in to your vaani account." },
      { property: "og:url", content: "https://vaani.life/login" },
      { property: "og:image", content: `https://vaani.life${ogImage}` },
      { name: "twitter:image", content: `https://vaani.life${ogImage}` },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/login" }],
  }),
  component: Login,
});

function Login() {
  const navigate = useNavigate();
  const { user, loading: sLoading } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { if (!sLoading && user) navigate({ to: "/home" }); }, [user, sLoading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError("Incorrect email or password. Please try again.");
      return;
    }
    navigate({ to: "/home" });
  };

  const signInWithGoogle = async () => {
    setError(null);
    setGoogleLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/home`,
    });
    if (result.error) {
      setGoogleLoading(false);
      toast.error("Couldn't sign in with Google. Please try again.");
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/home" });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="block text-center font-serif text-4xl text-t1">vaani</Link>
        <p className="mt-1 text-center text-sm text-t2">Welcome back to Bharat&rsquo;s voice.</p>

        <div className="surface-card mt-8 p-6 shadow-soft">
          <div className="text-center">
            <div className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-pu/10 font-serif text-xl text-pu">
              व
            </div>
            <h2 className="mt-3 font-serif text-xl text-t1">Sign in to vaani</h2>
            <p className="mt-1 text-xs text-t2">Your voice. Your language. Welcome back.</p>
          </div>

          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={googleLoading || loading}
            className="mt-5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-g2 bg-white px-4 py-2.5 text-sm font-medium text-t1 transition-colors hover:bg-g1 disabled:opacity-50"
          >
            <GoogleIcon />
            {googleLoading ? "Opening Google…" : "Continue with Google"}
          </button>

          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-g2" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-t3">or</span>
            <div className="h-px flex-1 bg-g2" />
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Field label="Email" type="email" value={email} onChange={setEmail} required autoComplete="email" />
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-t2">Password</span>
                <Link to="/forgot-password" className="text-xs font-medium text-pu hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-3 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
              />
            </div>
            <button
              disabled={loading}
              className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2 disabled:opacity-50"
            >
              {loading ? "Signing in…" : "Sign in"}
            </button>
            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-center text-sm text-red-700"
              >
                {error}
              </p>
            )}
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-t2">
          New here?{" "}
          <Link to="/signup" className="font-medium text-pu hover:underline">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, type, value, onChange, required, autoComplete }: {
  label: string; type: string; value: string; onChange: (v: string) => void; required?: boolean; autoComplete?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        autoComplete={autoComplete}
        className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-3 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
      />
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.91c1.7-1.57 2.69-3.88 2.69-6.62Z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.95-2.18l-2.91-2.26c-.8.54-1.83.86-3.04.86-2.34 0-4.32-1.58-5.03-3.7H.96v2.33A9 9 0 0 0 9 18Z" />
      <path fill="#FBBC05" d="M3.97 10.72A5.4 5.4 0 0 1 3.68 9c0-.6.1-1.18.29-1.72V4.95H.96A9 9 0 0 0 0 9c0 1.45.35 2.83.96 4.05l3.01-2.33Z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.34l2.58-2.58A9 9 0 0 0 9 0 9 9 0 0 0 .96 4.95L3.97 7.28C4.68 5.16 6.66 3.58 9 3.58Z" />
    </svg>
  );
}
