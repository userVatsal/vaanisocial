import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage } from "@/components/marketing-page";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — vaani" },
      { name: "description", content: "How vaani handles your personal data — including DPDP Act 2023 and UK/EU GDPR — what we collect, what we don't, and your rights." },
      { property: "og:title", content: "Privacy Policy — vaani" },
      { property: "og:description", content: "How vaani handles your personal data and protects your privacy." },
      { property: "og:url", content: "https://vaani.life/privacy" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/privacy" }],
  }),
  component: () => (
    <MarketingPage title="Privacy Policy">
      <p><i>Last updated: May 2026</i></p>
      <p>This Privacy Policy explains how vaani handles information when you use the platform.</p>

      <h2>0. Who we are</h2>
      <p>
        vaani is operated by <b>Vaani Social Ltd.</b>, a company incorporated in
        England &amp; Wales, trading as part of <b>Vats Ventures</b>. In this
        policy, &ldquo;vaani&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; refers
        to Vaani Social Ltd.
      </p>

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

      <h2>5. Data retention</h2>
      <p>
        We retain your account data for as long as your account is active. If
        you delete your account, your personal profile and posts are scheduled
        for purge and are permanently deleted from production systems within
        <b> 30 days</b>. Anonymised, aggregated usage data (with no link to
        your identity) may be retained for product analytics.
      </p>

      <h2>6. Your rights — India (DPDP Act 2023)</h2>
      <p>
        If you are based in India, you have rights under the Digital Personal
        Data Protection Act, 2023 (the &ldquo;DPDP Act&rdquo;), including the
        right to access, correct and erase your personal data, and to nominate
        another person to exercise these rights on your behalf. To exercise
        these rights, email{" "}
        <a href="mailto:hello@vaani.life">hello@vaani.life</a>. You may also
        raise grievances with India&rsquo;s Data Protection Board if your
        concern is not resolved.
      </p>

      <h2>7. Your rights — UK &amp; EU (GDPR)</h2>
      <p>
        If you are based in the United Kingdom or the European Economic Area,
        you have rights under the UK GDPR / EU GDPR, including the right to
        access, rectify, erase, restrict, port and object to the processing of
        your personal data. You may also lodge a complaint with the UK
        Information Commissioner&rsquo;s Office (ICO) or your local EU
        supervisory authority. Our lawful bases for processing are typically
        the performance of a contract (operating your account) and our
        legitimate interests (keeping the service safe).
      </p>

      <h2>8. Your rights — everywhere else</h2>
      <ul>
        <li>You can edit or delete your profile at any time.</li>
        <li>You can request export or deletion of your account by contacting us.</li>
      </ul>
      <h2>9. Contact</h2>
      <p>For privacy questions or requests, write to <a href="mailto:hello@vaani.life">hello@vaani.life</a>.</p>
    </MarketingPage>
  ),
});
