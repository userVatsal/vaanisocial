import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSession } from "@/hooks/use-session";
import { ArrowRight, MessageSquare, Users, Sparkles } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "vaani — The Voice of Bharat" },
      {
        name: "description",
        content:
          "The social internet for Bharat. Meaningful conversations, communities, and the next generation of Indian voices online.",
      },
      { property: "og:title", content: "vaani — The Voice of Bharat" },
      {
        property: "og:description",
        content:
          "Meaningful conversations and communities for Bharat. Join early access.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  const { user, loading } = useSession();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate({ to: "/home" });
  }, [loading, user, navigate]);

  return (
    <div className="min-h-screen bg-page">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <span className="font-serif text-3xl text-t1">vaani</span>
        <nav className="flex items-center gap-2">
          <Link
            to="/login"
            className="rounded-xl px-4 py-2 text-sm font-medium text-t1 hover:bg-g1"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="rounded-xl bg-pu px-4 py-2 text-sm font-medium text-white shadow-soft transition-colors hover:bg-pu2"
          >
            Join Early Access
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="py-16 text-center md:py-28">
          <span className="inline-flex items-center gap-2 rounded-full border border-g2 bg-white px-4 py-1.5 text-xs font-medium text-pu">
            <Sparkles className="h-3.5 w-3.5" />
            वाणी — The Voice of Bharat
          </span>
          <h1 className="mx-auto mt-8 max-w-3xl font-serif text-5xl leading-[1.05] tracking-tight text-t1 md:text-7xl">
            The social internet for Bharat.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-t2 md:text-xl">
            Meaningful conversations, communities, and the next generation of Indian voices online.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/signup"
              className="group inline-flex items-center gap-2 rounded-2xl bg-pu px-7 py-3.5 text-base font-medium text-white shadow-pop transition-colors hover:bg-pu2"
            >
              Join Early Access
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-2xl border border-g2 bg-white px-7 py-3.5 text-base font-medium text-t1 transition-colors hover:bg-g1"
            >
              I have an account
            </Link>
          </div>
        </section>

        <section className="grid gap-5 pb-24 md:grid-cols-3">
          <FeatureCard
            icon={<MessageSquare className="h-5 w-5" />}
            title="Vaaks"
            body="Share short, thoughtful posts. 280 characters. Text only. No noise."
          />
          <FeatureCard
            icon={<Users className="h-5 w-5" />}
            title="Sabhas"
            body="Communities for what matters to you — quietly, without the algorithm."
          />
          <FeatureCard
            icon={<Sparkles className="h-5 w-5" />}
            title="Sansaar"
            body="A calmer feed of real voices. Built for Bharat, designed beautifully."
          />
        </section>

        <footer className="border-t border-g2 py-8 text-sm text-t2">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/about" className="hover:text-t1">About</Link>
            <Link to="/manifesto" className="hover:text-t1">Manifesto</Link>
            <Link to="/community-guidelines" className="hover:text-t1">Community</Link>
            <Link to="/privacy" className="hover:text-t1">Privacy</Link>
            <Link to="/terms" className="hover:text-t1">Terms</Link>
          </div>
          <div className="mt-4 text-center">© vaani · Made for Bharat</div>
        </footer>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="surface-card p-6 shadow-soft transition-shadow hover:shadow-pop">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-g1 text-pu">
        {icon}
      </div>
      <h3 className="mt-4 font-serif text-2xl text-t1">{title}</h3>
      <p className="mt-2 text-[15px] leading-relaxed text-t2">{body}</p>
    </div>
  );
}
