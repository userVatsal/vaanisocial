import { createFileRoute } from "@tanstack/react-router";
import { MarketingPage } from "@/components/marketing-page";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — vaani" },
      { name: "description", content: "The terms that govern your use of vaani — eligibility, account responsibilities, content ownership and acceptable use." },
      { property: "og:title", content: "Terms of Service — vaani" },
      { property: "og:description", content: "The terms that govern your use of vaani — your account, your content, and acceptable use of the platform." },
      { property: "og:url", content: "https://vaani.life/terms" },
    ],
    links: [{ rel: "canonical", href: "https://vaani.life/terms" }],
  }),
  component: () => (
    <MarketingPage title="Terms of Service">
      <p><i>Last updated: May 2026</i></p>
      <p>By creating an account or using vaani, you agree to these Terms.</p>
      <h2>1. Eligibility</h2>
      <p>You must be at least 13 years old to use vaani. If you use vaani on behalf of an organisation, you confirm you have the authority to do so.</p>
      <h2>2. Your account</h2>
      <p>You are responsible for the activity that happens under your account and for keeping your credentials secure.</p>
      <h2>3. Your content</h2>
      <p>You retain ownership of the content you post on vaani. By posting, you grant vaani a non-exclusive, worldwide, royalty-free licence to host, display and distribute that content within the service.</p>
      <h2>4. Acceptable use</h2>
      <p>You agree to follow our <a href="/community-guidelines">Community Guidelines</a>. We may remove content or suspend accounts that violate them.</p>
      <h2>5. Service availability</h2>
      <p>vaani is an early-stage product. The service is provided &ldquo;as is&rdquo; and may change, be paused or be discontinued without notice.</p>
      <h2>6. Liability</h2>
      <p>To the maximum extent permitted by law, vaani is not liable for indirect or consequential damages arising from your use of the platform.</p>
      <h2>7. Changes to these Terms</h2>
      <p>We may update these Terms from time to time. We will post the latest version on this page.</p>

      <h2>8. Governing law &amp; jurisdiction</h2>
      <p>These Terms are governed by the laws of India.</p>
      <p>
        If you are a consumer based in the <b>United Kingdom</b>, nothing in
        these Terms removes or limits any rights you have under mandatory UK
        consumer-protection law, and you may also bring proceedings in the
        courts of your country of residence. If you are a consumer based in the
        <b> European Economic Area</b>, the same principle applies under your
        local mandatory EU consumer-protection law.
      </p>

      <h2>9. Dispute resolution</h2>
      <p>
        We&rsquo;ll try to resolve any dispute informally first. Please email{" "}
        <a href="mailto:hello@vaani.life">hello@vaani.life</a> and give us a
        reasonable opportunity to fix the issue. If we can&rsquo;t resolve it
        within 30 days, the dispute will be referred to arbitration under the
        rules then in force in the governing-law jurisdiction (or, where you
        are a UK / EU consumer, the courts described above).
      </p>

      <h2>10. Contact</h2>
      <p>Questions? <a href="mailto:hello@vaani.life">hello@vaani.life</a></p>
    </MarketingPage>
  ),
});
