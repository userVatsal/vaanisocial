import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage } from "@/components/marketing-page";
import ogImage from "/og/about.jpg?url";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — vaani" },
      { name: "description", content: "vaani is a Bharat-first social platform for meaningful conversations, communities and creators across India." },
      { property: "og:title", content: "About vaani" },
      { property: "og:description", content: "Why we are building India's own social internet — text-first, community-led, made in Bharat." },
      { property: "og:url", content: "https://vaani.life/about" },
      { property: "og:type", content: "article" },
      { property: "og:image", content: `https://vaani.life${ogImage}` },
      { name: "twitter:image", content: `https://vaani.life${ogImage}` },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/about" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "AboutPage",
        name: "About vaani",
        url: "https://vaani.life/about",
        description: "Why we are building India's own social internet.",
      }),
    }],
  }),
  component: () => (
    <MarketingPage title="A social internet, made in Bharat.">
      <p>vaani — वाणी — means voice. We are building a new kind of social platform for India and her diaspora: text-first, community-led, and designed for thoughtful conversation rather than outrage.</p>
      <h2>Why we exist</h2>
      <p>India has one of the world&rsquo;s largest internet populations, but almost none of the platforms we use every day are designed for us. Our languages, our humour, our public discourse, our startups — all live on systems built somewhere else, ranked by algorithms tuned for somewhere else.</p>
      <p>vaani is an attempt to change that. Quietly, deliberately, with patience.</p>
      <h2>What we believe</h2>
      <ul>
        <li>Conversation matters more than virality.</li>
        <li>Indian languages deserve first-class treatment, not Google-Translate afterthoughts.</li>
        <li>Communities should be small and meaningful before they&rsquo;re large and noisy.</li>
        <li>Indian creators, founders and writers deserve a stage built for them.</li>
        <li>An advertising network built in India, for India, is overdue.</li>
      </ul>
      <h2>Where we are</h2>
      <p>We are early. The product is intentionally small today — short text posts, topic communities and a calmer chronological feed. Bharat-language support, the Launch Pad for startups, and a creator-first ad network are on the way.</p>
      <p>Our founding cohort is being onboarded through May–June 2026. If you&rsquo;re reading this in those weeks, you&rsquo;re early — and that&rsquo;s on purpose.</p>

      <h2>The team</h2>
      <div className="not-prose mt-4 rounded-2xl border border-g2 bg-white p-5 shadow-soft">
        <div className="flex items-start gap-4">
          <div
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-pu/10 font-serif text-2xl text-pu"
            aria-hidden="true"
          >
            V
          </div>
          <div>
            <div className="font-medium text-t1">Vats Mishra</div>
            <div className="text-xs text-t2">Founder · Product &amp; Engineering</div>
            <p className="mt-2 text-sm leading-relaxed text-t2">
              Building vaani solo for now — between London and Bharat. Previously
              built and shipped consumer and AI products. Reach out at{" "}
              <a href="mailto:hello@vaani.life" className="font-medium text-pu hover:underline">
                hello@vaani.life
              </a>.
            </p>
          </div>
        </div>
      </div>
      <p className="mt-6">If any of this resonates, we&rsquo;d love to have you on board.</p>
    </MarketingPage>
  ),
});
