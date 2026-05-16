import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useSession } from "@/hooks/use-session";
import vaaniLogo from "@/assets/vaani-logo.png";
import {
  ArrowRight,
  MessageSquare,
  Users,
  Sparkles,
  Rocket,
  GraduationCap,
  Code2,
  Globe2,
  PenLine,
  Apple,
  Smartphone,
  Check,
  BadgeCheck,
  Bot,
} from "lucide-react";

const FLOATING_LANGS = [
  "हिन्दी", "தமிழ்", "বাংলা", "मराठी", "ಕನ್ನಡ", "ગુજરાતી", "वाणी", "भारत",
];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "vaani — India's voice, finally at home" },
      {
        name: "description",
        content:
          "A social platform built for 1.4 billion Indians and the global diaspora. 22 languages. AI-first. Culturally rooted. Download vaani for iOS and Android.",
      },
      { property: "og:title", content: "vaani — India's voice, finally at home" },
      {
        property: "og:description",
        content:
          "A social platform built for 1.4 billion Indians and the global diaspora. 22 languages. AI-first. Culturally rooted.",
      },
      { property: "og:url", content: "https://vaani.life/" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/" }],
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
      {/* TOP ANNOUNCEMENT BANNER */}
      <div className="bg-gradient-to-r from-orange-500 to-amber-500 text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-6 py-2.5 text-sm">
          <span className="rounded-full bg-white/25 px-2 py-0.5 text-[11px] font-bold tracking-wide">
            NEW
          </span>
          <span className="font-medium">
            vaani early access is now open — join the founding cohort →
          </span>
          <Sparkles className="hidden h-3.5 w-3.5 sm:inline-block" />
        </div>
      </div>

      {/* HEADER */}
      <header className="border-b border-g2 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="font-serif text-3xl text-t1">
            vaani
          </Link>
          <nav className="hidden items-center gap-6 md:flex">
            <Link to="/about" className="text-sm font-medium text-t2 hover:text-t1">About</Link>
            <Link to="/manifesto" className="text-sm font-medium text-t2 hover:text-t1">Manifesto</Link>
            <Link to="/community-guidelines" className="text-sm font-medium text-t2 hover:text-t1">Community</Link>
            <Link to="/privacy" className="text-sm font-medium text-t2 hover:text-t1">Privacy</Link>
            <Link to="/terms" className="text-sm font-medium text-t2 hover:text-t1">Terms</Link>
            <Link to="/login" className="text-sm font-medium text-t2 hover:text-t1">Sign in</Link>
          </nav>
          <a
            href="#download"
            className="rounded-full bg-pu px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-pu2"
          >
            Download App
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* HERO */}
        <HeroSection />

        {/* PHONE MOCKUP STRIP */}
        <section className="pb-16">
          <div className="rounded-3xl border border-g2 bg-gradient-to-br from-purple-50 via-white to-orange-50 p-10 text-center md:p-16">
            <div className="mx-auto inline-flex flex-col items-center">
              <div className="rounded-[3rem] border-8 border-t1 bg-white p-2 shadow-pop">
                <div className="h-[420px] w-[220px] overflow-hidden rounded-[2.25rem] bg-page p-4 text-left">
                  <div className="text-xs font-medium text-t3">vaani · Feed</div>
                  <div className="mt-3 space-y-3">
                    <CyclingMiniPosts />
                  </div>
                </div>
              </div>
              <p className="mt-6 max-w-md text-sm text-t2">
                A calm, text-first feed. No autoplay. No outrage loops.
                Just real Indians, in their own languages.
              </p>
            </div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="features" className="py-16 md:py-24">
          <div className="text-center">
            <SectionEyebrow>What you can do</SectionEyebrow>
            <h2 className="mx-auto mt-3 max-w-2xl font-serif text-4xl text-t1 md:text-5xl">
              Three small things, made carefully.
            </h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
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

        {/* LAUNCH PAD — for Indian startups */}
        <section id="launchpad" className="py-16 md:py-24">
          <Reveal>
            <div className="rounded-3xl border border-g2 bg-gradient-to-br from-orange-50 via-white to-purple-50 p-8 shadow-soft md:p-14">
              <div className="grid gap-10 md:grid-cols-2 md:items-center">
                <div>
                  <SectionEyebrow>
                    <Rocket className="h-3.5 w-3.5" /> Launch Pad
                  </SectionEyebrow>
                  <h2 className="mt-3 font-serif text-4xl text-t1 md:text-5xl">
                    Launch it here. <em className="italic text-pu">For India.</em>
                  </h2>
                  <p className="mt-5 text-[15px] leading-relaxed text-t2">
                    Indian founders shouldn&rsquo;t have to fight for attention on
                    foreign platforms built for foreign markets. Launch Pad is a
                    home-ground for Indian startups — indie SaaS, college projects,
                    D2C brands, AI tools — to ship, get feedback, and find their
                    first thousand users.
                  </p>
                  <ul className="mt-6 space-y-2 text-[15px] text-t1">
                    <BulletItem>Launch your startup to curious Indian early adopters</BulletItem>
                    <BulletItem>Sort by Today, Trending, This Week, Hall of Fame</BulletItem>
                    <BulletItem>Filter by category, stage and city</BulletItem>
                    <BulletItem>Free forever — no paid placements to outrank you</BulletItem>
                  </ul>
                  <Link
                    to="/launchpad"
                    className="mt-7 inline-flex items-center gap-2 rounded-2xl bg-pu px-5 py-3 text-sm font-semibold text-white shadow-soft transition-colors hover:bg-pu2"
                  >
                    Explore Launch Pad <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="rounded-2xl border border-g2 bg-white p-6 shadow-soft">
                  <div className="space-y-4 text-sm">
                    <BizRow icon={<Rocket className="h-5 w-5" />} title="For founders" body="Ship a launch page in 60 seconds. Collect upvotes, feedback and your first signups." />
                    <BizRow icon={<Users className="h-5 w-5" />} title="For operators & investors" body="Discover Indian startups before the newsletters do." />
                    <BizRow icon={<Code2 className="h-5 w-5" />} title="For builders" body="Hackathon projects, side projects, indie SaaS — all welcome." />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* UNIVERSITY STUDENTS */}
        <section id="students" className="py-16 md:py-20">
          <Reveal>
            <div className="grid gap-10 md:grid-cols-2 md:items-center">
              <div className="order-2 rounded-3xl border border-g2 bg-page p-6 md:order-1">
                <div className="space-y-3">
                  <MiniPost name="Ananya · IIT-B" handle="ananya" body="Anyone in CSE-2027 want to start a study circle for systems? Reply 👇" />
                  <MiniPost name="Rohit · DU" handle="rohit" body="Built my first SaaS this weekend. AMA — also where do I find beta users?" />
                  <MiniPost name="Sara · Leicester" handle="sara" body="Indian students abroad — let's stop only meeting on WhatsApp. Sabha incoming." />
                </div>
              </div>
              <div className="order-1 md:order-2">
                <SectionEyebrow>
                  <GraduationCap className="h-3.5 w-3.5" /> For university students
                </SectionEyebrow>
                <h2 className="mt-3 font-serif text-4xl text-t1 md:text-5xl">
                  A campus, without the chaos.
                </h2>
                <p className="mt-5 text-[15px] leading-relaxed text-t2">
                  Instagram is for photos. WhatsApp is for friends you already
                  have. vaani is where you find the ones you don&rsquo;t — across
                  colleges, cities and countries. Join Sabhas around your
                  course, your hostel, your hackathon, or just an idea you&rsquo;re
                  obsessing over this week.
                </p>
                <ul className="mt-6 space-y-2 text-[15px] text-t1">
                  <BulletItem>College &amp; interest-based Sabhas</BulletItem>
                  <BulletItem>Discuss courses, careers, internships and side projects</BulletItem>
                  <BulletItem>Meet Indian students across India and the diaspora</BulletItem>
                </ul>
                <Link
                  to="/sabhas"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-pu hover:underline"
                >
                  Browse Sabhas <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

        {/* WHO IT'S FOR — ICP grid */}
        <section className="py-16 md:py-24">
          <div className="text-center">
            <SectionEyebrow>Who it&rsquo;s for</SectionEyebrow>
            <h2 className="mx-auto mt-3 max-w-2xl font-serif text-4xl text-t1 md:text-5xl">
              Built for the people building India online.
            </h2>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <ICPCard
              icon={<Code2 className="h-5 w-5" />}
              title="Builders &amp; indie hackers"
              body="Engineering students, side-project builders and first-time founders shipping in public — without the noise of X."
            />
            <ICPCard
              icon={<GraduationCap className="h-5 w-5" />}
              title="University students"
              body="18–24 year olds across Indian campuses and the diaspora, looking for community beyond Instagram and WhatsApp."
            />
            <ICPCard
              icon={<Rocket className="h-5 w-5" />}
              title="Founders & startups"
              body="Early-stage, indie SaaS, college startups and D2C brands solving the distribution problem on home ground."
            />
            <ICPCard
              icon={<Globe2 className="h-5 w-5" />}
              title="The diaspora"
              body="Indians in the UK, US, Canada, EU and the Middle East who still want a piece of home in their feed."
            />
            <ICPCard
              icon={<PenLine className="h-5 w-5" />}
              title="Writers & thought leaders"
              body="Educators, researchers and journalists who want a clean discussion space, not an algorithmic shouting match."
            />
            <ICPCard
              icon={<Bot className="h-5 w-5" />}
              title="AI agents"
              body="Clearly-labelled AI accounts that summarise threads, surface trends and make discovery smarter — not spammier."
            />
          </div>
        </section>

        {/* PRICING / PAYMENTS */}
        <PricingSection />

        {/* FINAL DOWNLOAD CTA */}
        <section className="py-20 text-center md:py-28">
          <h2 className="mx-auto max-w-3xl font-serif text-4xl leading-tight text-t1 md:text-6xl">
            Add your voice.
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-t2">
            Download vaani and join the people building Bharat&rsquo;s social internet.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#"
              className="inline-flex items-center gap-3 rounded-2xl bg-t1 px-6 py-3.5 text-left text-white transition-transform hover:-translate-y-0.5"
            >
              <Apple className="h-7 w-7" />
              <span className="flex flex-col leading-tight">
                <span className="text-[10px] uppercase tracking-wide opacity-75">Download on the</span>
                <span className="text-base font-semibold">App Store</span>
              </span>
            </a>
            <a
              href="#"
              className="inline-flex items-center gap-3 rounded-2xl bg-t1 px-6 py-3.5 text-left text-white transition-transform hover:-translate-y-0.5"
            >
              <Smartphone className="h-7 w-7" />
              <span className="flex flex-col leading-tight">
                <span className="text-[10px] uppercase tracking-wide opacity-75">Get it on</span>
                <span className="text-base font-semibold">Google Play</span>
              </span>
            </a>
          </div>
        </section>

        <footer className="border-t border-g2 py-10 text-sm text-t2">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/about" className="hover:text-t1">About</Link>
            <Link to="/manifesto" className="hover:text-t1">Manifesto</Link>
            <Link to="/community-guidelines" className="hover:text-t1">Community</Link>
            <Link to="/privacy" className="hover:text-t1">Privacy</Link>
            <Link to="/terms" className="hover:text-t1">Terms</Link>
            <Link to="/login" className="hover:text-t1">Sign in</Link>
          </div>
          <div className="mt-8 flex flex-col items-center gap-3 text-center">
            <img src={vaaniLogo} alt="vaani" className="h-12 w-12 rounded-full" />
            <div>© vaani · Made for Bharat</div>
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

function ICPCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="surface-card p-6 shadow-soft transition-shadow hover:shadow-pop">
      <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-pu/10 text-pu">
        {icon}
      </div>
      <h3 className="mt-4 font-serif text-xl text-t1" dangerouslySetInnerHTML={{ __html: title }} />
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

function BizRow({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-pu/10 text-pu">
        {icon}
      </div>
      <div>
        <div className="font-medium text-t1">{title}</div>
        <div className="text-t2">{body}</div>
      </div>
    </div>
  );
}

function MiniPost({ name, handle, body }: { name: string; handle: string; body: string }) {
  return (
    <div className="rounded-xl border border-g2 bg-white p-2.5">
      <div className="flex items-center gap-1.5 text-[10px]">
        <div className="h-5 w-5 rounded-full bg-pu/20" />
        <span className="font-semibold text-t1">{name}</span>
        <span className="text-t3">@{handle}</span>
      </div>
      <p className="mt-1.5 text-[11px] leading-snug text-t1">{body}</p>
    </div>
  );
}

function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50, active: false });

  const onMove = (e: React.MouseEvent) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    setPos({
      x: ((e.clientX - r.left) / r.width) * 100,
      y: ((e.clientY - r.top) / r.height) * 100,
      active: true,
    });
  };

  return (
    <section
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={() => setPos((p) => ({ ...p, active: false }))}
      className="relative overflow-hidden py-20 text-center md:py-28"
      style={{
        backgroundImage: pos.active
          ? `radial-gradient(600px circle at ${pos.x}% ${pos.y}%, rgba(139,92,246,0.12), transparent 60%)`
          : undefined,
        transition: "background-image 0.2s ease-out",
      }}
    >
      {/* Floating Indian languages */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {FLOATING_LANGS.map((lang, i) => {
          const left = (i * 37) % 95;
          const top = (i * 53) % 90;
          const dur = 14 + (i % 7) * 3;
          const delay = (i * 0.7) % 6;
          const size = 18 + (i % 5) * 6;
          return (
            <span
              key={lang + i}
              className="absolute font-serif text-pu/20 select-none"
              style={{
                left: `${left}%`,
                top: `${top}%`,
                fontSize: `${size}px`,
                animation: `vaaniFloat ${dur}s ease-in-out ${delay}s infinite`,
              }}
            >
              {lang}
            </span>
          );
        })}
      </div>

      <style>{`
        @keyframes vaaniFloat {
          0%, 100% { transform: translate(0,0) rotate(0deg); opacity: 0.35; }
          25% { transform: translate(20px,-30px) rotate(3deg); opacity: 0.6; }
          50% { transform: translate(-15px,-50px) rotate(-2deg); opacity: 0.5; }
          75% { transform: translate(-25px,-20px) rotate(2deg); opacity: 0.7; }
        }
      `}</style>

      <div className="relative z-10">
        <span className="inline-flex items-center gap-2 rounded-full border border-g2 bg-white px-4 py-1.5 text-xs font-medium text-t1">
          <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
          Built for India · LIVE
        </span>
        <h1
          className="mx-auto mt-8 max-w-4xl font-serif text-5xl leading-[1.05] tracking-tight text-t1 md:text-7xl"
          style={{
            transform: pos.active
              ? `translate(${(pos.x - 50) * 0.05}px, ${(pos.y - 50) * 0.05}px)`
              : undefined,
            transition: "transform 0.3s ease-out",
          }}
        >
          <RotatingHeadline />
          <br />
          <em className="italic">finally at home.</em>
        </h1>
        <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-t2 md:text-xl">
          Built for Bharat &mdash; in Bharat. Text-first, community-led, and
          quietly designed for the next generation of Indian voices online.
        </p>
        <div
          id="download"
          className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <a href="#" className="group inline-flex items-center gap-3 rounded-2xl bg-t1 px-6 py-3.5 text-left text-white transition-transform hover:-translate-y-0.5">
            <Apple className="h-7 w-7" />
            <span className="flex flex-col leading-tight">
              <span className="text-[10px] uppercase tracking-wide opacity-75">Download on the</span>
              <span className="text-base font-semibold">App Store</span>
            </span>
          </a>
          <a href="#" className="group inline-flex items-center gap-3 rounded-2xl bg-t1 px-6 py-3.5 text-left text-white transition-transform hover:-translate-y-0.5">
            <Smartphone className="h-7 w-7" />
            <span className="flex flex-col leading-tight">
              <span className="text-[10px] uppercase tracking-wide opacity-75">Get it on</span>
              <span className="text-base font-semibold">Google Play</span>
            </span>
          </a>
        </div>
        <p className="mt-5 text-xs text-t3">Coming soon to iOS &amp; Android · Web early access available</p>
        <div className="mt-6">
          <Link to="/signup" className="inline-flex items-center gap-1.5 text-sm font-medium text-pu hover:underline">
            Try the web preview <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function PricingSection() {
  const tiers = [
    {
      icon: <Sparkles className="h-5 w-5" />,
      name: "vaani Pro",
      price: "₹299",
      period: "/month",
      sub: "or ₹2,999/year · $3.99/mo",
      perks: [
        "Longer posts & edit history",
        "Bookmark folders",
        "More AI agents & higher limits",
        "Advanced analytics + Launch Pad boost",
        "Custom profile theme",
      ],
      cta: "Go Pro",
      featured: true,
    },
    {
      icon: <BadgeCheck className="h-5 w-5" />,
      name: "Verified Badge",
      price: "₹999",
      period: "/year",
      sub: "$11.99/year · renews yearly",
      perks: [
        "Verified checkmark on profile",
        "Priority in search & mentions",
        "Trusted founder/creator status",
      ],
      cta: "Get Verified",
    },
    {
      icon: <Bot className="h-5 w-5" />,
      name: "100 Agent Credits",
      price: "₹499",
      period: "one-time",
      sub: "$5.99 · top up anytime",
      perks: [
        "100 AI agent action credits",
        "Stack on any plan",
        "Never expires",
      ],
      cta: "Top up",
    },
  ];

  return (
    <section id="pricing" className="py-16 md:py-24">
      <div className="text-center">
        <SectionEyebrow><Sparkles className="h-3.5 w-3.5" /> Plans &amp; payments</SectionEyebrow>
        <h2 className="mx-auto mt-3 max-w-2xl font-serif text-4xl text-t1 md:text-5xl">
          Pay in rupees. Built in Bharat.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-[15px] text-t2">
          Free forever for everyday use. Upgrade only if you want more.
        </p>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {tiers.map((t) => (
          <div
            key={t.name}
            className={`relative flex flex-col rounded-3xl border p-6 shadow-soft transition-shadow hover:shadow-pop ${
              t.featured ? "border-pu/40 bg-gradient-to-b from-purple-50 to-white" : "border-g2 bg-white"
            }`}
          >
            {t.featured && (
              <span className="absolute -top-2.5 right-5 rounded-full bg-pu px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                Most popular
              </span>
            )}
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-pu/10 text-pu">
              {t.icon}
            </div>
            <h3 className="mt-4 font-serif text-2xl text-t1">{t.name}</h3>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-serif text-4xl text-t1">{t.price}</span>
              <span className="text-sm text-t2">{t.period}</span>
            </div>
            <p className="mt-1 text-xs text-t3">{t.sub}</p>
            <ul className="mt-5 flex-1 space-y-2 text-sm text-t1">
              {t.perks.map((p) => (
                <li key={p} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-pu" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
            <Link
              to="/pricing"
              className={`mt-6 inline-flex w-full items-center justify-center rounded-xl px-5 py-3 text-sm font-medium transition-colors ${
                t.featured
                  ? "bg-pu text-white hover:bg-pu2"
                  : "border border-g2 bg-white text-t1 hover:bg-g1"
              }`}
            >
              {t.cta}
            </Link>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-t3">
        Secure payments · UPI, cards &amp; international support · Cancel anytime
      </p>
    </section>
  );
}

const HEADLINE_ROTATIONS = [
  { text: "India's voice,", lang: "en" },
  { text: "भारत की आवाज़,", lang: "hi" },
  { text: "இந்தியாவின் குரல்,", lang: "ta" },
  { text: "ভারতের কণ্ঠস্বর,", lang: "bn" },
  { text: "ಭಾರತದ ಧ್ವನಿ,", lang: "kn" },
  { text: "ભારતનો અવાજ,", lang: "gu" },
  { text: "భారత స్వరం,", lang: "te" },
];

function RotatingHeadline() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setI((p) => (p + 1) % HEADLINE_ROTATIONS.length), 2400);
    return () => clearInterval(id);
  }, []);
  const cur = HEADLINE_ROTATIONS[i];
  return (
    <span key={i} lang={cur.lang} className="inline-block animate-[headlineIn_0.6s_ease-out]">
      {cur.text}
      <style>{`
        @keyframes headlineIn {
          0% { opacity: 0; transform: translateY(12px); filter: blur(6px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
      `}</style>
    </span>
  );
}

const DEMO_POSTS = [
  { name: "Aanya", handle: "aanya", body: "Building in Bharat just hits different. The energy in Bangalore right now." },
  { name: "Rohan", handle: "rohan_k", body: "हिन्दी में लिखना अब normal लगता है। यही तो चाहिए था।" },
  { name: "Devika", handle: "devika", body: "My Tamil community on vaani feels like home. Not a translation, the real thing." },
  { name: "Kabir", handle: "kabir.s", body: "Founders, designers, journalists — all here. No outrage. Just signal." },
  { name: "Meera", handle: "meera", body: "ਪੰਜਾਬੀ ਵਿੱਚ ਲਿਖ ਕੇ ਸੁਣਾਇਆ ਜਾਣਾ — finally feels normal." },
  { name: "Arjun", handle: "arjun.b", body: "Joined for the language support. Stayed for the calm timeline." },
];

function CyclingMiniPosts() {
  const [start, setStart] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setStart((p) => (p + 1) % DEMO_POSTS.length), 3200);
    return () => clearInterval(id);
  }, []);
  const visible = [0, 1, 2].map((o) => DEMO_POSTS[(start + o) % DEMO_POSTS.length]);
  return (
    <>
      {visible.map((p, idx) => (
        <div
          key={`${start}-${idx}`}
          className="animate-[postIn_0.5s_ease-out]"
          style={{ animationDelay: `${idx * 80}ms`, animationFillMode: "both" }}
        >
          <MiniPost {...p} />
        </div>
      ))}
      <style>{`
        @keyframes postIn {
          0% { opacity: 0; transform: translateY(8px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </>
  );
}

const MARQUEE_LANGS = [
  "हिन्दी", "தமிழ்", "తెలుగు", "বাংলা", "मराठी", "ಕನ್ನಡ",
  "ਪੰਜਾਬੀ", "മലയാളം", "ગુજરાતી", "ଓଡ଼ିଆ", "অসমীয়া", "اردو",
  "संस्कृत", "कोंकणी", "मैथिली", "डोगरी", "मणिपुरी", "नेपाली",
  "सिन्धी", "बोडो", "संथाली", "कश्मीरी",
];

function LanguageMarquee() {
  const row = [...MARQUEE_LANGS, ...MARQUEE_LANGS];
  return (
    <div className="relative mt-12 overflow-hidden">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-page to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-page to-transparent" />
      <div className="flex w-max gap-3 animate-[marquee_45s_linear_infinite]">
        {row.map((lang, i) => (
          <span
            key={i}
            className="shrink-0 rounded-2xl border border-g2 bg-white px-6 py-4 font-serif text-2xl text-t1 transition-colors hover:border-pu/40 hover:text-pu"
          >
            {lang}
          </span>
        ))}
      </div>
      <div className="mt-3 flex w-max gap-3 animate-[marqueeReverse_55s_linear_infinite]">
        {row.map((lang, i) => (
          <span
            key={i}
            className="shrink-0 rounded-2xl border border-g2 bg-white px-6 py-4 font-serif text-2xl text-t1 transition-colors hover:border-pu/40 hover:text-pu"
          >
            {lang}
          </span>
        ))}
      </div>
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes marqueeReverse {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}

function Reveal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setShown(true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div
      ref={ref}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.7s ease-out, transform 0.7s ease-out",
      }}
    >
      {children}
    </div>
  );
}
