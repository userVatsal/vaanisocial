import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage } from "@/components/marketing-page";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — vaani" },
      { name: "description", content: "How vaani handles your personal data, what we collect, what we don't, and your rights as a user on the platform." },
      { property: "og:title", content: "Privacy Policy — vaani" },
      { property: "og:description", content: "How vaani handles your personal data and protects your privacy." },
      { property: "og:url", content: "https://vaani.life/privacy" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/privacy" }],
  }),
  component: () => (
    <MarketingPage title="Privacy Policy">
      <p><i>Last updated: May 2026</i></p>
      <p>This Privacy Policy explains how Vats Ventures / Vaani Social Pvt. Ltd. ("vaani", "we", "us") collects, uses and protects information when you use vaani.</p>
      <h2>1. Information we collect</h2>
      <ul>
        <li><b>Account data</b>: name, username, email address, password (stored hashed), and profile content you choose to add (bio, avatar).</li>
        <li><b>Content you post</b>: posts, replies, likes, reposts, community memberships and other interactions.</li>
        <li><b>Technical data</b>: device type, IP address, browser, and basic usage telemetry needed to keep the service running and secure.</li>
      </ul>
      <h2>2. How we use it</h2>
      <ul>
        <li>To operate, secure and improve vaani.</li>
        <li>To send you essential service emails (verification, password reset, security alerts).</li>
        <li>To moderate the platform and enforce the Community Guidelines.</li>
      </ul>
      <h2>3. What we do not do</h2>
      <ul>
        <li>We do not sell your personal data.</li>
        <li>We do not share your data with third-party advertisers in the current phase of vaani.</li>
        <li>We do not read or expose your private account information for marketing.</li>
      </ul>
      <h2>4. Storage and security</h2>
      <p>Your data is stored on managed cloud infrastructure with industry-standard access controls, encryption in transit, and routine backups.</p>
      <h2>5. Your rights</h2>
      <ul>
        <li>You can edit or delete your profile at any time.</li>
        <li>You can request export or deletion of your account by contacting us.</li>
      </ul>
      <h2>6. Contact</h2>
      <p>For privacy questions or requests, write to <a href="mailto:hello@vaani.life">hello@vaani.life</a>.</p>
    </MarketingPage>
  ),
});
