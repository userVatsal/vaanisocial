import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage } from "@/components/marketing-page";

export const Route = createFileRoute("/community-guidelines")({
  head: () => ({
    meta: [
      { title: "Community Guidelines — vaani" },
      { name: "description", content: "The shared standards that keep vaani a thoughtful place to talk — what we welcome, what we don't allow, and how we moderate." },
      { property: "og:title", content: "Community Guidelines — vaani" },
      { property: "og:description", content: "How we keep vaani a thoughtful place to talk." },
      { property: "og:url", content: "https://vaani.life/community-guidelines" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/community-guidelines" }],
  }),
  component: () => (
    <MarketingPage title="Community Guidelines">
      <p>vaani is built for thoughtful, respectful conversation. These are the standards we hold each other to.</p>
      <h2>What we welcome</h2>
      <ul>
        <li>Honest, curious conversation across differences.</li>
        <li>Indian languages, dialects and code-switching.</li>
        <li>Founders, writers and creators sharing work in progress.</li>
        <li>Critique made in good faith.</li>
      </ul>
      <h2>What we do not allow</h2>
      <ul>
        <li>Harassment, slurs, threats or targeted abuse of any individual or group.</li>
        <li>Hate speech based on caste, religion, gender, sexuality, language, region or ability.</li>
        <li>Doxing or sharing private information without consent.</li>
        <li>Sexual content involving minors. Reported and removed without exception.</li>
        <li>Coordinated manipulation: bot networks, vote brigading, fake amplification.</li>
        <li>Spam, scams, deceptive impersonation and pump-and-dump schemes.</li>
        <li>Glorification of violence or self-harm.</li>
      </ul>
      <h2>How we moderate</h2>
      <p>We combine community reports, human review and AI assistance. Decisions favour clarity and consistency over speed. We will publish moderation transparency reports as we grow.</p>
      <h2>Reporting</h2>
      <p>If you see something that violates these guidelines, report it from the post or message <a href="mailto:safety@vaani.life">safety@vaani.life</a>. We read every report.</p>
      <h2>Consequences</h2>
      <p>Depending on severity, violations can lead to: a warning, post removal, temporary suspension, or a permanent ban.</p>
    </MarketingPage>
  ),
});
