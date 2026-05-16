import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef } from "react";
import { format } from "date-fns";
import { Calendar, Pencil, Upload } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";
import { fetchUserVaaks } from "@/lib/vaaks";
import { Avatar } from "@/components/avatar";
import { VaakCard } from "@/components/vaak-card";
import { FollowButton } from "@/components/follow-button";
import { ProfileActions } from "@/components/profile-actions";

export const Route = createFileRoute("/_app/profile/$username")({
  head: ({ params }) => ({
    meta: [
      { title: `@${params.username} — vaani` },
      { name: "description", content: `Follow @${params.username} on vaani — posts, replies and conversations from the Bharat-first social platform.` },
      { property: "og:title", content: `@${params.username} on vaani` },
      { property: "og:description", content: `Posts, replies and conversations from @${params.username} on vaani.` },
      { property: "og:url", content: `https://vaani.life/profile/${params.username}` },
      { property: "og:type", content: "profile" },
    ],
    links: [{ rel: "canonical", href: `https://vaani.life/profile/${params.username}` }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: `https://vaani.life/profile/${params.username}`,
        mainEntity: { "@type": "Person", alternateName: `@${params.username}` },
      }),
    }],
  }),
  component: Profile,
});

function Profile() {
  const { username } = Route.useParams();
  const { user } = useSession();

  const { data: profile, isLoading, refetch } = useQuery({
    queryKey: ["profile", username],
    queryFn: async () => {
      const { data } = await supabase
        .from("profiles")
        .select("id, username, name, bio, avatar_url, created_at")
        .eq("username", username)
        .maybeSingle();
      return data;
    },
  });

  const { data: counts } = useQuery({
    queryKey: ["profile-counts", profile?.id],
    enabled: !!profile?.id,
    queryFn: async () => {
      const [followers, following] = await Promise.all([
        supabase.from("follows").select("id", { count: "exact", head: true }).eq("following_id", profile!.id),
        supabase.from("follows").select("id", { count: "exact", head: true }).eq("follower_id", profile!.id),
      ]);
      return { followers: followers.count ?? 0, following: following.count ?? 0 };
    },
  });

  const { data: vaaks } = useQuery({
    queryKey: ["profile-vaaks", profile?.id, user?.id ?? null],
    enabled: !!profile?.id,
    queryFn: () => fetchUserVaaks(profile!.id, user?.id ?? null),
  });

  if (isLoading) return <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>;
  if (!profile) return <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5"><p className="text-t2">No such user.</p></div>;

  const isMe = user?.id === profile.id;

  return (
    <>
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <h1 className="truncate font-serif text-xl md:text-2xl">{profile.name}</h1>
        <p className="truncate text-xs text-t2">@{profile.username}</p>
      </header>

      <ProfileHeader profile={profile} isMe={isMe} counts={counts} onUpdated={() => refetch()} />

      <div className="mt-4 border-t border-g2 px-4 py-3 md:px-5">
        <h2 className="text-sm font-medium text-t2">Posts</h2>
      </div>
      {!vaaks || vaaks.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-t2">No posts yet.</p>
      ) : (
        vaaks.map((v) => <VaakCard key={v.id} vaak={v} invalidateKeys={[["profile-vaaks"]]} />)
      )}
    </>
  );
}

function ProfileHeader({
  profile, isMe, counts, onUpdated,
}: {
  profile: { id: string; username: string; name: string; bio: string | null; avatar_url: string | null; created_at: string };
  isMe: boolean;
  counts?: { followers: number; following: number };
  onUpdated: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const save = async () => {
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ name, bio: bio || null }).eq("id", profile.id);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Profile updated");
    setEditing(false);
    onUpdated();
  };

  const upload = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) { toast.error("Image must be under 2MB"); return; }
    const ext = file.name.split(".").pop() || "png";
    const path = `${profile.id}/avatar-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, { upsert: true });
    if (error) { toast.error(error.message); return; }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    const { error: updErr } = await supabase.from("profiles").update({ avatar_url: data.publicUrl }).eq("id", profile.id);
    if (updErr) { toast.error(updErr.message); return; }
    toast.success("Avatar updated");
    onUpdated();
  };

  return (
    <section className="px-4 py-5 md:px-5">
      <div className="flex items-start justify-between gap-4">
        <div className="relative">
          <Avatar src={profile.avatar_url} username={profile.username} name={profile.name} size={88} />
          {isMe && (
            <>
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 rounded-full border border-g2 bg-white p-2 text-pu shadow-soft hover:bg-g1"
                title="Change avatar"
              >
                <Upload className="h-3.5 w-3.5" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); }}
              />
            </>
          )}
        </div>
        {isMe ? (
          !editing && (
            <button onClick={() => setEditing(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-g2 bg-white px-4 py-2 text-sm font-medium text-t1 hover:bg-g1">
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          )
        ) : (
          <div className="flex items-center gap-2">
            <FollowButton targetId={profile.id} />
            <ProfileActions profileId={profile.id} />
          </div>
        )}
      </div>

      {editing ? (
        <div className="mt-4 space-y-3">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} className="w-full rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20" />
          <textarea value={bio} onChange={(e) => setBio(e.target.value)} maxLength={160} rows={3} placeholder="Add a bio (160 characters)" className="w-full resize-none rounded-xl border border-g2 bg-white px-4 py-2.5 text-[15px] focus:border-pu focus:outline-none focus:ring-2 focus:ring-pu/20" />
          <div className="flex gap-2">
            <button onClick={save} disabled={saving} className="rounded-xl bg-pu px-4 py-2 text-sm font-medium text-white hover:bg-pu2 disabled:opacity-50">{saving ? "Saving…" : "Save"}</button>
            <button onClick={() => { setEditing(false); setName(profile.name); setBio(profile.bio ?? ""); }} className="rounded-xl border border-g2 bg-white px-4 py-2 text-sm text-t1 hover:bg-g1">Cancel</button>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <h2 className="font-serif text-2xl text-t1">{profile.name}</h2>
          <p className="text-sm text-t2">@{profile.username}</p>
          {profile.bio && <p className="mt-3 whitespace-pre-wrap text-[15px] text-t1">{profile.bio}</p>}
          <div className="mt-3 flex items-center gap-4 text-sm text-t2">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              Joined {format(new Date(profile.created_at), "MMMM yyyy")}
            </span>
          </div>
          <div className="mt-3 flex gap-5 text-sm">
            <a href={`/profile/${profile.username}/following`} className="hover:underline">
              <b className="text-t1">{counts?.following ?? 0}</b> <span className="text-t2">Following</span>
            </a>
            <a href={`/profile/${profile.username}/followers`} className="hover:underline">
              <b className="text-t1">{counts?.followers ?? 0}</b> <span className="text-t2">Followers</span>
            </a>
          </div>
        </div>
      )}
    </section>
  );
}
