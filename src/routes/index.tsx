import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useSession } from "@/hooks/use-session";
import {
  ArrowRight,
  MessageSquare,
  Users,
  Sparkles,
  Rocket,
  Languages,
  ShieldCheck,
  Megaphone,
  Check,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "vaani — The Voice of Bharat" },
      {
        name: "description",
        content:
          "India's social platform for meaningful conversations, communities, and startups. Built for Bharat, in Bharat.",
      },
      { property: "og:title", content: "vaani — The Voice of Bharat" },
      {
        property: "og:description",
        content:
          "India's social platform for meaningful conversations, communities, and startups.",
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
            to="/manifesto"
            className="hidden rounded-xl px-4 py-2 text-sm font-medium text-t1 hover:bg-g1 sm:inline-block"
          >
            Manifesto
          </Link>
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
        {/* HERO */}
        <section className="py-16 text-center md:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-g2 bg-white px-4 py-1.5 text-xs font-medium text-pu">
            <Sparkles className="h-3.5 w-3.5" />
            वाणी — The Voice of Bharat
          </span>
          <h1 className="mx-auto mt-8 max-w-3xl font-serif text-5xl leading-[1.05] tracking-tight text-t1 md:text-7xl">
            India&rsquo;s social platform for conversations, communities and startups.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-t2 md:text-xl">
            Built for Bharat &mdash; in Bharat. Text-first, community-led, and
            quietly designed for the next generation of Indian voices online.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/signup"
              className="group inline-flex items-center gap-2 rounded-2xl bg-pu px-7 py-3.5 text-base font-medium text-white shadow-pop transition-colors hover:bg-pu2"
            >
              Join the conversation
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              to="/manifesto"
              className="inline-flex items-center gap-2 rounded-2xl border border-g2 bg-white px-7 py-3.5 text-base font-medium text-t1 transition-colors hover:bg-g1"
            >
              Read the manifesto
            </Link>
          </div>
        </section>

        {/* PROBLEM */}
        <section className="border-y border-g2 py-12 md:py-16">
          <h2 className="mx-auto max-w-3xl text-center font-serif text-3xl text-t1 md:text-4xl">
            The internet for India was never built for India.
          </h2>
          <div className="mx-auto mt-10 grid max-w-4xl gap-6 text-center text-[15px] text-t2 md:grid-cols-3">
            <p>Foreign-built feeds rank our discourse by foreign auctions.</p>
            <p>Engagement loops reward outrage, not thought or craft.</p>
            <p>Our languages and our startups have nowhere that feels like home.</p>
          </div>
        </section>

        {/* WHAT YOU CAN DO */}
        <section className="py-16 md:py-24">
          <SectionEyebrow>The product, today</SectionEyebrow>
          <h2 className="mt-3 max-w-2xl font-serif text-4xl text-t1 md:text-5xl">
            Three small things, made carefully.
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            <FeatureCard
              icon={<MessageSquare className="h-5 w-5" />}
              title="Posts"
              body="Short, thoughtful text. 280 characters. No autoplay video, no rage bait."
            />
            <FeatureCard
              icon={<Users className="h-5 w-5" />}
              title="Communities"
              body="Small rooms for what matters to you. Without the algorithm, without the noise."
            />
            <FeatureCard
              icon={<Sparkles className="h-5 w-5" />}
              title="Feed"
              body="Chronological. People you follow. Real voices, in the order they spoke."
            />
          </div>
        </section>

        {/* LAUNCH PAD */}
        <section className="rounded-3xl border border-g2 bg-white p-8 shadow-soft md:p-12">
          <div className="grid gap-8 md:grid-cols-2 md:items-center">
            <div>
              <SectionEyebrow>
                <Rocket className="h-3.5 w-3.5" /> Launch Pad &middot; Coming soon
              </SectionEyebrow>
              <h2 className="mt-3 font-serif text-3xl text-t1 md:text-4xl">
                A home for Indian startups.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-t2">
                Founder profiles. Company pages. Early-adopter discovery. A free
                place for Indian founders to launch, validate and find their
                first thousand users &mdash; without paying foreign ad networks
                for the privilege.
              </p>
              <ul className="mt-6 space-y-2 text-[15px] text-t1">
                <BulletItem>Verified founder badges</BulletItem>
                <BulletItem>Public company pages and changelogs</BulletItem>
                <BulletItem>Discovery for early adopters and operators</BulletItem>
              </ul>
            </div>
            <div className="rounded-2xl border border-g2 bg-page p-6">
              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pu/10 text-pu">
                    <Rocket className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium text-t1">For founders</div>
                    <div className="text-t2">
                      Launch your company to a community of curious Indian early
                      adopters.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pu/10 text-pu">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium text-t1">For operators</div>
                    <div className="text-t2">
                      Discover startups before they show up on every newsletter.
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pu/10 text-pu">
                    <Megaphone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium text-t1">For India</div>
                    <div className="text-t2">
                      A startup ecosystem with its own watering hole.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* BHARAT */}
        <section className="py-16 md:py-24">
          <div className="grid gap-10 md:grid-cols-2 md:items-center">
            <div>
              <SectionEyebrow>
                <Languages className="h-3.5 w-3.5" /> Bharat language layer
              </SectionEyebrow>
              <h2 className="mt-3 font-serif text-3xl text-t1 md:text-4xl">
                Indian languages, treated as first class.
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-t2">
                Hindi, Tamil, Telugu, Bengali, Marathi, Punjabi, Kannada,
                Malayalam, Gujarati, Odia, Assamese &mdash; not as
                Google-Translate afterthoughts, but as native citizens of the
                feed. Translate any post, write in any script, follow voices in
                any language.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center font-serif text-2xl text-t1">
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">हिन्दी</span>
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">தமிழ்</span>
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">తెలుగు</span>
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">বাংলা</span>
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">मराठी</span>
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">ಕನ್ನಡ</span>
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">ਪੰਜਾਬੀ</span>
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">മലയാളം</span>
              <span className="rounded-2xl border border-g2 bg-white px-3 py-4">ગુજરાતી</span>
            </div>
          </div>
        </section>

        {/* PRINCIPLES */}
        <section className="py-12 md:py-16">
          <SectionEyebrow>What we believe</SectionEyebrow>
          <h2 className="mt-3 max-w-2xl font-serif text-4xl text-t1 md:text-5xl">
            Calm by design.
          </h2>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Principle title="Conversations over outrage" />
            <Principle title="Communities over algorithms" />
            <Principle title="Bharat-first, not Bharat-also" />
            <Principle title="Independent infrastructure" />
          </div>
        </section>

        {/* WHO IT'S FOR */}
        <section className="py-12 md:py-16">
          <h2 className="text-center font-serif text-3xl text-t1 md:text-4xl">
            For the people building India online.
          </h2>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            {[
              "University students",
              "Founders",
              "Developers",
              "Writers & creators",
              "Designers",
              "Journalists",
              "The diaspora",
            ].map((label) => (
              <span
                key={label}
                className="rounded-full border border-g2 bg-white px-4 py-2 text-sm text-t1"
              >
                {label}
              </span>
            ))}
          </div>
        </section>

        {/* ROADMAP */}
        <section className="py-16 md:py-20">
          <SectionEyebrow>The road ahead</SectionEyebrow>
          <h2 className="mt-3 font-serif text-4xl text-t1 md:text-5xl">
            Built in seasons, not sprints.
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <Phase
              n="01"
              title="Social Foundation"
              status="Shipping"
              body="Posts, communities, profiles, follows, notifications. The town square."
              live
            />
            <Phase
              n="02"
              title="Bharat Languages"
              status="Next"
              body="AI translation, native scripts, regional creator onboarding."
            />
            <Phase
              n="03"
              title="Launch Pad"
              status="Soon"
              body="Founder verification, company pages, startup discovery for India."
            />
            <Phase
              n="04"
              title="Independent Ad Network"
              status="Later"
              body="An advertising and creator-monetisation network built in India, for India."
            />
          </div>
        </section>

        {/* TRUST STRIP */}
        <section className="rounded-3xl border border-g2 bg-white p-8 text-center shadow-soft md:p-12">
          <ShieldCheck className="mx-auto h-7 w-7 text-pu" />
          <h2 className="mt-4 font-serif text-2xl text-t1 md:text-3xl">
            Independent, India-owned, built for the long run.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] leading-relaxed text-t2">
            vaani is built by Vats Ventures &middot; Vaani Social Pvt. Ltd.
            We are deliberately small, deliberately Indian, and we are not in a
            hurry.
          </p>
        </section>

        {/* FINAL CTA */}
        <section className="py-20 text-center md:py-28">
          <h2 className="mx-auto max-w-3xl font-serif text-4xl leading-tight text-t1 md:text-6xl">
            Add your voice.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-t2">
            Early access is open. Join the people building Bharat&rsquo;s social internet.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/signup"
              className="group inline-flex items-center gap-2 rounded-2xl bg-pu px-7 py-3.5 text-base font-medium text-white shadow-pop transition-colors hover:bg-pu2"
            >
              Create your account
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

        <footer className="border-t border-g2 py-8 text-sm text-t2">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/about" className="hover:text-t1">About</Link>
            <Link to="/manifesto" className="hover:text-t1">Manifesto</Link>
            <Link to="/community-guidelines" className="hover:text-t1">Community</Link>
            <Link to="/privacy" className="hover:text-t1">Privacy</Link>
            <Link to="/terms" className="hover:text-t1">Terms</Link>
          </div>
          <div className="mt-4 text-center">
            © vaani &middot; Vats Ventures / Vaani Social Pvt. Ltd. &middot; Made for Bharat
          </div>
        </footer>
      </main>
    </div>
  );
}

function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-g2 bg-white px-3 py-1 text-xs font-medium text-pu">
      {children}
    </span>
  );
}

function FeatureCard({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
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

function BulletItem({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <Check className="mt-0.5 h-4 w-4 shrink-0 text-pu" />
      <span>{children}</span>
    </li>
  );
}

function Principle({ title }: { title: string }) {
  return (
    <div className="surface-card p-5 shadow-soft">
      <p className="font-serif text-lg text-t1">{title}</p>
    </div>
  );
}

function Phase({
  n,
  title,
  status,
  body,
  live,
}: {
  n: string;
  title: string;
  status: string;
  body: string;
  live?: boolean;
}) {
  return (
    <div className="surface-card p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="font-serif text-sm text-t3">{n}</span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
            live ? "bg-pu/10 text-pu" : "bg-g1 text-t2"
          }`}
        >
          {status}
        </span>
      </div>
      <h3 className="mt-3 font-serif text-xl text-t1">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-t2">{body}</p>
    </div>
  );
}
