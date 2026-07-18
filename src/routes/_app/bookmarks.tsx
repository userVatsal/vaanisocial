import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bookmark } from "lucide-react";
import { useSession } from "@/hooks/use-session";
import { supabase } from "@/integrations/supabase/client";
import { fetchVaaksByIds } from "@/lib/vaaks";
import { VaakCard } from "@/components/vaak-card";

export const Route = createFileRoute("/_app/bookmarks")({
  head: () => ({ meta: [{ title: "Bookmarks — vaani" }] }),
  component: BookmarksPage,
});

const BOOKMARKS_INVALIDATE_KEYS = [["bookmarks"], ["bookmark-vaaks"]];

interface BookmarkRow {
  id: string;
  folder: string;
  created_at: string;
  post_id: string;
}

function BookmarksPage() {
  const { user } = useSession();
  const { data: rows, isLoading } = useQuery({
    queryKey: ["bookmarks", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data } = await supabase
        .from("bookmarks")
        .select("id, folder, created_at, post_id")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      return (data as BookmarkRow[]) ?? [];
    },
  });

  const { data: vaaks } = useQuery({
    queryKey: [
      "bookmark-vaaks",
      user?.id,
      (rows ?? []).map((r: BookmarkRow) => r.post_id).join(","),
    ],
    enabled: !!user && !!rows && rows.length > 0,
    queryFn: () =>
      fetchVaaksByIds(
        (rows ?? []).map((r: BookmarkRow) => r.post_id),
        user?.id ?? null,
      ),
  });

  return (
    <div className="mx-auto max-w-2xl">
      <header className="sticky top-0 z-20 -mx-4 border-b border-g2 bg-page/85 px-4 py-3 backdrop-blur md:-mx-5 md:px-5">
        <div className="flex items-center gap-2">
          <Bookmark size={20} className="text-pu" />
          <h1 className="font-serif text-2xl text-t1">Bookmarks</h1>
        </div>
      </header>
      {isLoading ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : !rows || rows.length === 0 ? (
        <div className="mx-4 my-8 surface-card p-10 text-center md:mx-5">
          <h3 className="font-serif text-2xl text-t1">No bookmarks yet.</h3>
          <p className="mt-2 text-sm text-t2">Tap the bookmark icon on any post to save it here.</p>
        </div>
      ) : !vaaks ? (
        <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>
      ) : (
        vaaks.map((v) => (
          <VaakCard key={v.id} vaak={v} invalidateKeys={BOOKMARKS_INVALIDATE_KEYS} />
        ))
      )}
    </div>
  );
}
