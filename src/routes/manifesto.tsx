import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage } from "@/components/marketing-page";
import ogImage from "/og/manifesto.jpg?url";

export const Route = createFileRoute("/manifesto")({
  head: () => ({
    meta: [
      { title: "Manifesto — vaani" },
      { name: "description", content: "The Bharat-first principles guiding what we build at vaani — words over noise, small over loud, slow over rushed." },
      { property: "og:title", content: "The vaani Manifesto" },
      { property: "og:description", content: "Bharat-first principles for a calmer, more thoughtful social internet." },
      { property: "og:url", content: "https://vaani.life/manifesto" },
      { property: "og:type", content: "article" },
      { property: "og:image", content: `https://vaani.life${ogImage}` },
      { name: "twitter:image", content: `https://vaani.life${ogImage}` },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/manifesto" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Article",
        headline: "The vaani Manifesto",
        url: "https://vaani.life/manifesto",
        author: { "@type": "Organization", name: "vaani" },
      }),
    }],
  }),
  component: () => (
    <MarketingPage title="The vaani manifesto.">
      <p>This is what we believe and how we will build.</p>
      <h2>1. Bharat first.</h2>
      <p>We design for Indian users by default — not as a localisation afterthought. Our languages, our reading rhythms, our public squares.</p>
      <h2>2. Words over noise.</h2>
      <p>Text is the most honest medium online. We will resist the temptation to chase autoplay video and rage-bait.</p>
      <h2>3. Small is beautiful.</h2>
      <p>The most meaningful things on the internet happen in small rooms. Communities on vaani should feel like communities, not stadiums.</p>
      <h2>4. The algorithm serves you, not us.</h2>
      <p>You should be able to see what you want to see, in the order you want to see it. Recommendations are help, not handcuffs.</p>
      <h2>5. India deserves its own ad network.</h2>
      <p>Ads done with care, paid in rupees, ranked by Indian intent — not by foreign auctions.</p>
      <h2>6. Founders and creators are first-class citizens.</h2>
      <p>Launch Pad, founder verification and creator monetisation are not afterthoughts. They are the point.</p>
      <h2>7. Slow is okay.</h2>
      <p>We will ship deliberately, listen often and resist the pressure to be everything at once.</p>
    </MarketingPage>
  ),
});
