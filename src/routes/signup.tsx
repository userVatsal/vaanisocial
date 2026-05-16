import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";

const schema = z.object({
  name: z.string().trim().min(1).max(50),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, "3–20 letters, numbers, or _"),
  email: z.string().trim().email().max(255),
  password: z.string().min(6).max(72),
});

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Join vaani — The Voice of Bharat" },
      { name: "description", content: "Create your vaani account and join Bharat's text-first, community-led social platform for thoughtful conversation." },
      { property: "og:title", content: "Join vaani — The Voice of Bharat" },
      { property: "og:description", content: "Create your vaani account and join the conversation in Bharat." },
      { property: "og:url", content: "https://vaani.life/signup" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/signup" }],
  }),
  component: Signup,
});

function Signup() {
  const navigate = useNavigate();
  const { user, loading: sLoading } = useSession();
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (!sLoading && user) navigate({ to: "/home" }); }, [user, sLoading, navigate]);

  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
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

  return (
    <div className="flex min-h-screen items-center justify-center bg-page px-4 py-10">
      <div className="w-full max-w-[420px]">
        <Link to="/" className="block text-center font-serif text-4xl text-t1">vaani</Link>
        <p className="mt-1 text-center text-sm text-t2">Add your voice to Bharat.</p>
        <form onSubmit={submit} className="surface-card mt-8 space-y-4 p-6 shadow-soft">
          <Field label="Name" value={form.name} onChange={set("name")} required />
          <Field label="Username" value={form.username} onChange={(v) => set("username")(v.toLowerCase())} required placeholder="lowercase, no spaces" />
          <Field label="Email" type="email" value={form.email} onChange={set("email")} required />
          <Field label="Password" type="password" value={form.password} onChange={set("password")} required />
          <button
            disabled={loading}
            className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2 disabled:opacity-50"
          >
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-t2">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-pu hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, type = "text", value, onChange, required, placeholder }: {
  label: string; type?: string; value: string; onChange: (v: string) => void; required?: boolean; placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-3 text-[15px] text-t1 placeholder:text-t3 focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
      />
    </label>
  );
}
