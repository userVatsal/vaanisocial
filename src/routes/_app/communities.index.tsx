import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { UnauthGate } from "@/components/unauth-gate";

export const Route = createFileRoute("/_app/communities/")({
  head: () => ({
    meta: [
      { title: "Communities — vaani" },
      { name: "description", content: "Small rooms for what matters to you on vaani. Discover and join Indian communities — without the algorithm." },
      { property: "og:title", content: "Communities — vaani" },
      { property: "og:description", content: "Discover and join Bharat-first communities on vaani." },
      { property: "og:url", content: "https://vaani.life/communities" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/communities" }],
  }),
  component: CommunitiesGate,
});

function CommunitiesGate() {
  const { user, loading } = useSession();
  if (loading) return <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>;
  if (!user) {
    return (
      <UnauthGate
        pageName="Communities"
        description="Communities on vaani are small rooms for the things that matter to you — without the algorithm and without the noise. Sign in to join the conversation."
        features={[
          "Topic, college and city-based communities",
          "Conversations in your language",
          "Create your own community in seconds",
        ]}
      />
    );
  }
  return <CommunitiesList />;
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 30);

function CommunitiesList() {
  const { user } = useSession();
  const [openCreate, setOpenCreate] = useState(false);

  const { data: communities, isLoading } = useQuery({
    queryKey: ["communities-list"],
    queryFn: async () => {
      const { data } = await supabase
        .from("sabhas")
        .select("id, slug, name, description, icon_emoji, created_at, members:sabha_members(count)")
        .order("created_at", { ascending: false })
        .limit(50);
      return data;
    },
  });

  const { data: myMemberships } = useQuery({
    queryKey: ["my-memberships", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase.from("sabha_members").select("sabha_id").eq("user_id", user!.id);
      return new Set((data ?? []).map((d) => d.sabha_id));
    },
  });

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 flex items-center justify-between border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="font-serif text-2xl">Communities</h1>
        <button
          onClick={() => setOpenCreate(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-pu px-3.5 py-2 text-sm font-medium text-white hover:bg-pu2"
        >
          <Plus className="h-4 w-4" /> New
        </button>
      </header>

      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !communities || communities.length === 0 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <h3 className="font-serif text-2xl text-t1">No communities yet.</h3>
          <p className="mt-2 text-sm text-t2">Create the first community on vaani.</p>
        </div>
      ) : (
        <ul className="stagger-children divide-y divide-g2">
          {communities.map((s) => {
            const memberCount = (s.members as any)?.[0]?.count ?? 0;
            const joined = myMemberships?.has(s.id);
            return (
              <li key={s.id} className="flex items-center gap-3 px-4 py-4 transition-all duration-200 hover:bg-g1/40 md:px-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-g1 text-2xl text-pu">
                  {(s as { icon_emoji?: string | null }).icon_emoji || <Users className="h-5 w-5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to="/communities/$slug" params={{ slug: s.slug }} className="block">
                    <div className="truncate font-medium text-t1 hover:underline">{s.name}</div>
                    <div className="truncate text-xs text-t2">/{s.slug} · {memberCount} member{memberCount === 1 ? "" : "s"}</div>
                    {s.description && <p className="mt-1 line-clamp-2 text-sm text-t2">{s.description}</p>}
                  </Link>
                </div>
                <JoinButton sabhaId={s.id} joined={!!joined} />
              </li>
            );
          })}
        </ul>
      )}

      <CreateCommunityDialog open={openCreate} onOpenChange={setOpenCreate} />
    </>
  );
}

function JoinButton({ sabhaId, joined }: { sabhaId: string; joined: boolean }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const m = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error("Sign in");
      if (joined) {
        await supabase.from("sabha_members").delete().eq("user_id", user.id).eq("sabha_id", sabhaId);
      } else {
        await supabase.from("sabha_members").insert({ user_id: user.id, sabha_id: sabhaId });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-memberships"] });
      qc.invalidateQueries({ queryKey: ["communities-list"] });
      qc.invalidateQueries({ queryKey: ["community"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });
  return (
    <button
      onClick={() => m.mutate()}
      className={`shrink-0 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
        joined
          ? "border border-g2 bg-white text-t1 hover:bg-g1"
          : "bg-pu text-white hover:bg-pu2"
      }`}
    >
      {joined ? "Joined" : "Join"}
    </button>
  );
}

const communitySchema = z.object({
  name: z.string().trim().min(1).max(50),
  slug: z.string().regex(/^[a-z0-9-]{2,30}$/, "2–30 lowercase letters, numbers, dashes"),
  description: z.string().trim().max(280).optional(),
  icon_emoji: z.string().max(8).optional(),
});

const EMOJI_OPTIONS = ["🪔", "🕉️", "🎨", "🏏", "📚", "💻", "🎬", "🎵", "🍛", "🌾", "✊", "🌏"];

function CreateCommunityDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { user } = useSession();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [emoji, setEmoji] = useState("🪔");
  const [busy, setBusy] = useState(false);

  const create = async () => {
    const parsed = communitySchema.safeParse({ name, slug, description: description || undefined, icon_emoji: emoji });
    if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
    if (!user) return;
    setBusy(true);
    const { data, error } = await supabase.from("sabhas").insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description ?? null,
      icon_emoji: parsed.data.icon_emoji ?? null,
      creator_id: user.id,
    }).select("id").maybeSingle();
    if (error) { setBusy(false); toast.error(error.message); return; }
    if (data) {
      await supabase.from("sabha_members").insert({ user_id: user.id, sabha_id: data.id });
    }
    setBusy(false);
    qc.invalidateQueries({ queryKey: ["communities-list"] });
    qc.invalidateQueries({ queryKey: ["my-memberships"] });
    toast.success("Community created");
    setName(""); setSlug(""); setDescription(""); setEmoji("🪔");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-3xl border-g2 sm:max-w-[480px]">
        <DialogHeader><DialogTitle className="font-serif text-2xl">Create a community</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <span className="text-xs font-medium text-t2">Icon</span>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {EMOJI_OPTIONS.map((e) => (
                <button
                  type="button"
                  key={e}
                  onClick={() => setEmoji(e)}
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border text-xl ${
                    emoji === e ? "border-pu bg-pu/5" : "border-g2 bg-white hover:bg-g1"
                  }`}
                >
                  {e}
                </button>
              ))}
            </div>
          </div>
          <Input label="Name" value={name} onChange={(v) => { setName(v); if (!slug) setSlug(slugify(v)); }} />
          <Input label="Slug" value={slug} onChange={(v) => setSlug(slugify(v))} hint="Used in the URL" />
          <Textarea label="Description (optional)" value={description} onChange={setDescription} max={280} />
          <button onClick={create} disabled={busy} className="w-full rounded-xl bg-pu px-5 py-3 text-sm font-medium text-white hover:bg-pu2 disabled:opacity-50">
            {busy ? "Creating…" : "Create"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Input({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="mt-1.5 w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20" />
      {hint && <span className="mt-1 block text-xs text-t3">{hint}</span>}
    </label>
  );
}
function Textarea({ label, value, onChange, max }: { label: string; value: string; onChange: (v: string) => void; max: number }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-t2">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} maxLength={max} rows={3} className="mt-1.5 w-full resize-none rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20" />
    </label>
  );
}
