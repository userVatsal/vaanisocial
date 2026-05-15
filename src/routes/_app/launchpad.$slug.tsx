import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUp, Globe, Rocket, Calendar } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useSession } from "@/hooks/use-session";

export const Route = createFileRoute("/_app/launchpad/$slug")({
  head: ({ params }) => ({ meta: [{ title: `${params.slug} — Launch Pad — vaani` }] }),
  component: CompanyPage,
});

function CompanyPage() {
  const { slug } = useParams({ from: "/_app/launchpad/$slug" });
  const { user } = useSession();
  const qc = useQueryClient();

  const { data: company, isLoading } = useQuery({
    queryKey: ["company", slug],
    queryFn: async () => {
      const { data } = await supabase
        .from("companies")
        .select("id, slug, name, tagline, description, logo_url, website, launching_at, creator_id, created_at, upvotes:company_upvotes(count)")
        .eq("slug", slug)
        .maybeSingle();
      return data;
    },
  });

  const { data: creator } = useQuery({
    queryKey: ["company-creator", company?.creator_id],
    enabled: !!company?.creator_id,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("username, name").eq("id", company!.creator_id).maybeSingle();
      return data;
    },
  });

  const { data: upvoted } = useQuery({
    queryKey: ["company-upvoted", company?.id, user?.id],
    enabled: !!company && !!user,
    queryFn: async () => {
      const { data } = await supabase.from("company_upvotes").select("id").eq("company_id", company!.id).eq("user_id", user!.id).maybeSingle();
      return !!data;
    },
  });

  if (isLoading) return <p className="px-5 py-12 text-center text-sm text-t2">Loading…</p>;
  if (!company) return <p className="px-5 py-12 text-center text-sm text-t2">Not found.</p>;

  const count = (company.upvotes as any)?.[0]?.count ?? 0;

  const toggleUpvote = async () => {
    if (!user) return toast.error("Sign in to upvote");
    if (upvoted) {
      await supabase.from("company_upvotes").delete().eq("user_id", user.id).eq("company_id", company.id);
    } else {
      const { error } = await supabase.from("company_upvotes").insert({ user_id: user.id, company_id: company.id });
      if (error && !error.message.includes("duplicate")) return toast.error(error.message);
    }
    qc.invalidateQueries({ queryKey: ["company", slug] });
    qc.invalidateQueries({ queryKey: ["company-upvoted"] });
    qc.invalidateQueries({ queryKey: ["my-company-upvotes"] });
  };

  return (
    <article className="px-4 pt-4 md:px-5">
      <Link to="/launchpad" className="text-sm text-t2 hover:text-pu">← Launch Pad</Link>
      <div className="mt-4 flex items-start gap-4">
        {company.logo_url ? (
          <img src={company.logo_url} alt={company.name} className="h-20 w-20 rounded-3xl object-cover" />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-g1 text-pu">
            <Rocket className="h-8 w-8" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-3xl text-t1">{company.name}</h1>
          {company.tagline && <p className="mt-1 text-t2">{company.tagline}</p>}
          <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-t3">
            {company.launching_at && (
              <span className="inline-flex items-center gap-1"><Calendar className="h-3 w-3" />{company.launching_at}</span>
            )}
            {creator && (
              <Link to="/profile/$username" params={{ username: creator.username }} className="hover:text-pu">by @{creator.username}</Link>
            )}
          </div>
        </div>
        <button
          onClick={toggleUpvote}
          className={`flex shrink-0 flex-col items-center gap-0.5 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
            upvoted ? "border-pu bg-pu/5 text-pu" : "border-g2 bg-white text-t2 hover:border-pu/40 hover:text-pu"
          }`}
        >
          <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
          {count}
        </button>
      </div>

      {company.website && (
        <a href={company.website} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-g2 bg-white px-4 py-2 text-sm text-t1 hover:border-pu/40 hover:text-pu">
          <Globe className="h-4 w-4" /> Visit website
        </a>
      )}

      {company.description && (
        <div className="mt-6 surface-card p-5">
          <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-t1">{company.description}</p>
        </div>
      )}
    </article>
  );
}
