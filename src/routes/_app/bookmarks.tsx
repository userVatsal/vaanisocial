import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { Bookmark } from "lucide-react";

export const Route = createFileRoute("/_app/bookmarks")({
  component: BookmarksPage,
});

function BookmarksPage() {
  const { user } = useSession();
  const { data: rows, isLoading } = useQuery({
    queryKey: ["bookmarks", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("bookmarks")
        .select("id, folder, created_at, post_id, posts(id, content, created_at, user_id, profiles(username, name, avatar_url))")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  const folders = Array.from(new Set((rows ?? []).map((r: any) => r.folder)));

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="flex items-center gap-2">
        <Bookmark size={20} className="text-pu" />
        <h1 className="font-serif text-2xl text-t1">Bookmarks</h1>
      </div>
      {isLoading ? (
        <p className="mt-6 text-sm text-t2">Loading…</p>
      ) : !rows || rows.length === 0 ? (
        <p className="mt-6 text-sm text-t2">
          No bookmarks yet. Tap the bookmark icon on any post to save it here.
        </p>
      ) : (
        folders.map((folder) => (
          <section key={folder} className="mt-6">
            <h2 className="text-sm font-medium uppercase tracking-wide text-t2">{folder}</h2>
            <ul className="stagger-children mt-2 divide-y divide-g2 rounded-2xl border border-g2 bg-white">
              {(rows as any[])
                .filter((r) => r.folder === folder)
                .map((r) => (
                  <li key={r.id} className="px-4 py-3">
                    <p className="text-sm text-t1 whitespace-pre-wrap">
                      {r.posts?.content ?? "(post deleted)"}
                    </p>
                    <p className="mt-1 text-xs text-t2">
                      @{r.posts?.profiles?.username ?? "unknown"}
                    </p>
                  </li>
                ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
