import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { Check, X as XIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { lovable } from "@/integrations/lovable";
import { PasswordStrength, scorePassword } from "@/components/password-strength";
import ogImage from "/og/home.jpg?url";

const schema = z.object({
  name: z.string().trim().min(1).max(50),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, "3–20 letters, numbers, or _"),
  email: z.string().trim().email().max(255),
  password: z.string().min(8, "Use at least 8 characters").max(72),
});

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Join vaani — The Voice of Bharat" },
      { name: "description", content: "Create your vaani account and join Bharat's text-first, community-led social platform for thoughtful conversation." },
      { property: "og:title", content: "Join vaani — The Voice of Bharat" },
      { property: "og:description", content: "Create your vaani account and join the conversation in Bharat." },
      { property: "og:url", content: "https://vaani.life/signup" },
      { property: "og:image", content: `https://vaani.life${ogImage}` },
      { name: "twitter:image", content: `https://vaani.life${ogImage}` },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/signup" }],
  }),
  component: Signup,
});

type UsernameStatus = "idle" | "checking" | "available" | "taken" | "invalid";

async function suggestUsernames(base: string): Promise<string[]> {
  const clean = base.toLowerCase().replace(/[^a-z0-9_]/g, "").slice(0, 15);
  if (!clean) return [];
  const candidates = [
    `${clean}_in`,
    `${clean}${Math.floor(Math.random() * 90 + 10)}`,
    `the_${clean}`.slice(0, 20),
    `${clean}_bharat`.slice(0, 20),
    `${clean}${Math.floor(Math.random() * 900 + 100)}`,
  ].filter((c) => /^[a-z0-9_]{3,20}$/.test(c));
  const { data } = await supabase.from("profiles").select("username").in("username", candidates);
  const taken = new Set((data ?? []).map((d) => d.username));
  return candidates.filter((c) => !taken.has(c)).slice(0, 4);
}

function Signup() {
  const navigate = useNavigate();
  const { user, loading: sLoading } = useSession();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => { if (!sLoading && user) navigate({ to: "/home" }); }, [user, sLoading, navigate]);

  // Debounced username availability check
  useEffect(() => {
    const u = form.username.trim().toLowerCase();
    if (!u) { setUsernameStatus("idle"); setSuggestions([]); return; }
    if (!/^[a-z0-9_]{3,20}$/.test(u)) { setUsernameStatus("invalid"); setSuggestions([]); return; }
    setUsernameStatus("checking");
    const id = setTimeout(async () => {
      const { count } = await supabase
        .from("profiles")
        .select("id", { head: true, count: "exact" })
        .eq("username", u);
      if (u !== form.username.trim().toLowerCase()) return;
      const taken = (count ?? 0) > 0;
      setUsernameStatus(taken ? "taken" : "available");
      if (taken) {
        const s = await suggestUsernames(u);
        if (u === form.username.trim().toLowerCase()) setSuggestions(s);
      } else {
        setSuggestions([]);
      }
    }, 400);
    return () => clearTimeout(id);
  }, [form.username]);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const passwordsMatch = form.password.length > 0 && form.password === form.confirm;
  const passwordStrong = scorePassword(form.password) >= 2;
  const canSubmit =
    acceptedTerms &&
    passwordsMatch &&
    passwordStrong &&
    usernameStatus === "available" &&
    !loading;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedTerms) { toast.error("Please accept the Terms and Community Guidelines"); return; }
    if (form.password !== form.confirm) { toast.error("Passwords don't match"); return; }
    if (!passwordStrong) { toast.error("Pick a stronger password"); return; }
    const parsed = schema.safeParse({
      name: form.name,
      username: form.username,
      email: form.email,
      password: form.password,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { name: parsed.data.name, username: parsed.data.username },
      },
    });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Account created — check your email");
    navigate({ to: "/verify-email", search: { email: parsed.data.email } });
  };

  const signUpWithGoogle = async () => {
    setGoogleLoading(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: `${window.location.origin}/home`,
    });
    if (result.error) {
      setGoogleLoading(false);
      toast.error("Couldn't sign up with Google. Please try again.");
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/home" });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="block text-center font-serif text-4xl text-t1">vaani</Link>
        <p className="mt-1 text-center text-sm text-t2">Add your voice to Bharat.</p>

        <div className="surface-card mt-8 p-6 shadow-soft">
          <button
            type="button"
            onClick={signUpWithGoogle}
            disabled={googleLoading || loading}
            className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-g2 bg-white px-4 py-2.5 text-sm font-medium text-t1 transition-colors hover:bg-g1 disabled:opacity-50"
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
            <Field label="Name" value={form.name} onChange={set("name")} required />

            <label className="block">
              <span className="text-xs font-medium text-t2">Username</span>
              <div className="relative mt-1.5">
                <input
                  value={form.username}
                  onChange={(e) => set("username")(e.target.value.toLowerCase())}
                  required
                  placeholder="lowercase, no spaces"
                  className="w-full rounded-xl border border-g2 bg-white px-4 py-3 pr-10 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
                />
                <UsernameAdornment status={usernameStatus} />
              </div>
              <UsernameHint status={usernameStatus} />
              {usernameStatus === "taken" && suggestions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="text-xs text-t3">Try:</span>
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => set("username")(s)}
                      className="rounded-full border border-g2 bg-white px-2.5 py-0.5 text-xs font-medium text-pu hover:bg-pu/5"
                    >
                      @{s}
                    </button>
                  ))}
                </div>
              )}
            </label>

            <Field label="Email" type="email" value={form.email} onChange={set("email")} required />

            <label className="block">
              <span className="text-xs font-medium text-t2">Password</span>
              <input
                type="password"
                value={form.password}
                onChange={(e) => set("password")(e.target.value)}
                required
                autoComplete="new-password"
                className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-3 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
              />
              <PasswordStrength password={form.password} />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-t2">Confirm password</span>
              <input
                type="password"
                value={form.confirm}
                onChange={(e) => set("confirm")(e.target.value)}
                required
                autoComplete="new-password"
                className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-3 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
              />
              {form.confirm && !passwordsMatch && (
                <p className="mt-1 text-xs text-red-600">Passwords don&rsquo;t match</p>
              )}
            </label>

            <label className="flex items-start gap-2 text-xs text-t2">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-g2 text-pu focus:ring-pu"
              />
              <span>
                I agree to vaani&rsquo;s{" "}
                <Link to="/terms" className="font-medium text-pu hover:underline">Terms of Service</Link>{" "}
                and{" "}
                <Link to="/community-guidelines" className="font-medium text-pu hover:underline">
                  Community Guidelines
                </Link>.
              </span>
            </label>

            <button
              disabled={!canSubmit}
              className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Creating…" : "Create account"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-t2">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-pu hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function UsernameAdornment({ status }: { status: UsernameStatus }) {
  if (status === "idle") return null;
  if (status === "checking") {
    return (
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-t3">…</span>
    );
  }
  if (status === "available") {
    return (
      <Check className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-green-600" />
    );
  }
  return (
    <XIcon className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-red-500" />
  );
}

function UsernameHint({ status }: { status: UsernameStatus }) {
  if (status === "available") return <p className="mt-1 text-xs text-green-600">Username available</p>;
  if (status === "taken") return <p className="mt-1 text-xs text-red-600">Username already taken</p>;
  if (status === "invalid") return <p className="mt-1 text-xs text-t3">3–20 letters, numbers or underscores</p>;
  return null;
}

function Field({ label, type = "text", value, onChange, required }: {
  label: string; type?: string; value: string; onChange: (v: string) => void; required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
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
