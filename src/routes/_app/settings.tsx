import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, KeyRound, Trash2, User as UserIcon, Bell, Palette } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { deleteMyAccount } from "@/lib/account.functions";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({ meta: [{ title: "Settings — vaani" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const { user } = useSession();
  const navigate = useNavigate();
  const deleteAccount = useServerFn(deleteMyAccount);

  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [delBusy, setDelBusy] = useState(false);
  const [confirm, setConfirm] = useState("");

  const changePassword = async () => {
    if (pw.length < 8) return toast.error("Password must be at least 8 characters");
    if (pw !== pw2) return toast.error("Passwords don't match");
    setPwBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setPwBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Password updated");
    setPw(""); setPw2("");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  };

  const removeAccount = async () => {
    if (confirm !== "delete my account") return toast.error("Type the phrase exactly to confirm");
    setDelBusy(true);
    try {
      await deleteAccount();
      await supabase.auth.signOut();
      toast.success("Your account has been deleted");
      navigate({ to: "/" });
    } catch (e) {
      setDelBusy(false);
      toast.error(e instanceof Error ? e.message : "Failed to delete account");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="font-serif text-xl md:text-2xl">Settings</h1>
        <p className="truncate text-xs text-t2">{user?.email}</p>
      </header>

      <div className="space-y-4 px-4 py-5 md:px-5">
        <NotificationPrefsSection />
        <AppearanceSection />

        <Section icon={<UserIcon className="h-4 w-4" />} title="Profile">
          <p className="text-sm text-t2">Edit your name, bio, and avatar from your profile page.</p>
          <Link to="/profile" className="mt-3 inline-flex rounded-xl border border-g2 bg-white px-4 py-2 text-sm font-medium text-t1 hover:bg-g1">
            Go to profile
          </Link>
        </Section>

        <Section icon={<KeyRound className="h-4 w-4" />} title="Change password">
          <div className="space-y-2.5">
            <Field label="New password" type="password" value={pw} onChange={setPw} />
            <Field label="Confirm new password" type="password" value={pw2} onChange={setPw2} />
            <button
              onClick={changePassword}
              disabled={pwBusy}
              className="rounded-xl bg-pu px-4 py-2 text-sm font-medium text-white hover:bg-pu2 disabled:opacity-50"
            >
              {pwBusy ? "Updating…" : "Update password"}
            </button>
          </div>
        </Section>

        <Section icon={<LogOut className="h-4 w-4" />} title="Sign out">
          <p className="text-sm text-t2">Sign out of vaani on this device.</p>
          <button
            onClick={signOut}
            className="mt-3 inline-flex rounded-xl border border-g2 bg-white px-4 py-2 text-sm font-medium text-t1 hover:bg-g1"
          >
            Sign out
          </button>
        </Section>

        <section className="surface-card border-red-200 p-5 shadow-soft">
          <div className="flex items-center gap-2 text-red-600">
            <Trash2 className="h-4 w-4" />
            <h2 className="font-serif text-lg">Delete account</h2>
          </div>
          <p className="mt-2 text-sm text-t2">
            This permanently deletes your account. Your posts and profile will remain on
            vaani as an unclaimed record but cannot be modified. This cannot be undone.
          </p>
          <div className="mt-3 space-y-2.5">
            <Field
              label="Type 'delete my account' to confirm"
              value={confirm}
              onChange={setConfirm}
            />
            <button
              onClick={removeAccount}
              disabled={delBusy || confirm !== "delete my account"}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {delBusy ? "Deleting…" : "Delete my account"}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="surface-card p-5 shadow-soft">
      <div className="flex items-center gap-2 text-t1">
        {icon}
        <h2 className="font-serif text-lg">{title}</h2>
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20"
      />
    </label>
  );
}

type NotifPrefs = {
  push: boolean; email: boolean; likes: boolean;
  follows: boolean; replies: boolean; reposts: boolean; mentions: boolean;
};
const DEFAULT_PREFS: NotifPrefs = {
  push: true, email: true, likes: true, follows: true, replies: true, reposts: true, mentions: true,
};

function NotificationPrefsSection() {
  const { user } = useSession();
  const [prefs, setPrefs] = useState<NotifPrefs>(DEFAULT_PREFS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("notification_prefs").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data?.notification_prefs) setPrefs({ ...DEFAULT_PREFS, ...(data.notification_prefs as Partial<NotifPrefs>) });
      setLoaded(true);
    });
  }, [user]);

  const update = async (key: keyof NotifPrefs, value: boolean) => {
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    if (!user) return;
    const { error } = await supabase.from("profiles").update({ notification_prefs: next }).eq("id", user.id);
    if (error) toast.error(error.message);
  };

  const rows: { key: keyof NotifPrefs; label: string; hint?: string }[] = [
    { key: "push", label: "Push notifications" },
    { key: "email", label: "Email notifications" },
    { key: "follows", label: "New followers" },
    { key: "likes", label: "Likes on your posts" },
    { key: "replies", label: "Replies" },
    { key: "reposts", label: "Reposts" },
    { key: "mentions", label: "Mentions" },
  ];

  return (
    <Section icon={<Bell className="h-4 w-4" />} title="Notifications">
      {!loaded ? (
        <p className="text-sm text-t2">Loading…</p>
      ) : (
        <div className="space-y-3">
          {rows.map((r) => (
            <div key={r.key} className="flex items-center justify-between gap-3">
              <span className="text-sm text-t1">{r.label}</span>
              <Switch checked={prefs[r.key]} onCheckedChange={(v) => update(r.key, !!v)} />
            </div>
          ))}
        </div>
      )}
    </Section>
  );
}

function AppearanceSection() {
  const [size, setSize] = useState<"small" | "regular" | "large">(() =>
    (typeof window !== "undefined" && (localStorage.getItem("vaani-text-size") as "small" | "regular" | "large")) || "regular"
  );
  useEffect(() => {
    if (typeof document === "undefined") return;
    const rootSize = size === "small" ? "14px" : size === "large" ? "17px" : "15px";
    document.documentElement.style.fontSize = rootSize;
    localStorage.setItem("vaani-text-size", size);
  }, [size]);

  return (
    <Section icon={<Palette className="h-4 w-4" />} title="Appearance">
      <div>
        <span className="text-xs font-medium text-t2">Text size</span>
        <div className="mt-2 inline-flex rounded-xl border border-g2 bg-white p-1">
          {(["small", "regular", "large"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSize(s)}
              className={`rounded-lg px-3 py-1.5 text-sm capitalize ${
                size === s ? "bg-pu text-white" : "text-t2 hover:bg-g1"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-t3">Dark mode is coming soon — vaani is light-mode-first for readability.</p>
      </div>
    </Section>
  );
}
