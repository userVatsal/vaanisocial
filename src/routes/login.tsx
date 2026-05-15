import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — vaani" },
      { name: "description", content: "Sign in to vaani, the Bharat-first social platform for meaningful conversations and communities." },
      { property: "og:title", content: "Sign in — vaani" },
      { property: "og:description", content: "Sign in to your vaani account." },
      { property: "og:url", content: "https://vaani.life/login" },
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

  useEffect(() => { if (!sLoading && user) navigate({ to: "/home" }); }, [user, sLoading, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    navigate({ to: "/home" });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="block text-center font-serif text-4xl text-t1">vaani</Link>
        <p className="mt-1 text-center text-sm text-t2">Welcome back to Bharat's voice.</p>
        <form onSubmit={submit} className="surface-card mt-8 space-y-4 p-6 shadow-soft">
          <Field label="Email" type="email" value={email} onChange={setEmail} required autoComplete="email" />
          <Field label="Password" type="password" value={password} onChange={setPassword} required autoComplete="current-password" />
          <button
            disabled={loading}
            className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2 disabled:opacity-50"
          >
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>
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
