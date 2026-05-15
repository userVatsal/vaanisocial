import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

// Supabase "Send Email Hook" payload (Standard Webhooks format)
interface AuthEmailPayload {
  user: { email: string; id?: string };
  email_data: {
    token: string;
    token_hash: string;
    redirect_to: string;
    email_action_type:
      | "signup"
      | "recovery"
      | "magiclink"
      | "invite"
      | "email_change"
      | "email_change_current"
      | "email_change_new"
      | "reauthentication";
    site_url: string;
    token_new?: string;
    token_hash_new?: string;
  };
}

function verifyStandardWebhook(
  rawSecret: string,
  webhookId: string,
  webhookTimestamp: string,
  webhookSignatureHeader: string,
  body: string,
): boolean {
  // Supabase stores the secret as "v1,whsec_<base64>". Strip the prefix.
  const secret = rawSecret.replace(/^v1,/, "").replace(/^whsec_/, "");
  const secretBytes = Buffer.from(secret, "base64");

  const signedPayload = `${webhookId}.${webhookTimestamp}.${body}`;
  const expected = createHmac("sha256", secretBytes)
    .update(signedPayload)
    .digest("base64");

  // Header format: "v1,<sig> v1,<sig2> ..."
  const sigs = webhookSignatureHeader.split(" ").map((s) => s.split(",")[1]).filter(Boolean);
  for (const sig of sigs) {
    try {
      const a = Buffer.from(sig);
      const b = Buffer.from(expected);
      if (a.length === b.length && timingSafeEqual(a, b)) return true;
    } catch {
      // continue
    }
  }
  return false;
}

function buildConfirmationUrl(p: AuthEmailPayload): string {
  const base = p.email_data.site_url.replace(/\/$/, "");
  const params = new URLSearchParams({
    token_hash: p.email_data.token_hash,
    type: p.email_data.email_action_type,
    redirect_to: p.email_data.redirect_to || base,
  });
  return `${base}/auth/confirm?${params.toString()}`;
}

function renderEmail(p: AuthEmailPayload): { subject: string; html: string; text: string } {
  const action = p.email_data.email_action_type;
  const link = buildConfirmationUrl(p);
  const code = p.email_data.token;

  const titles: Record<string, string> = {
    signup: "Confirm your email — vaani",
    recovery: "Reset your password — vaani",
    magiclink: "Your sign-in link for vaani",
    invite: "You've been invited to vaani",
    email_change: "Confirm your new email — vaani",
    email_change_current: "Confirm email change — vaani",
    email_change_new: "Confirm your new email — vaani",
    reauthentication: "Confirm it's you — vaani",
  };
  const headlines: Record<string, string> = {
    signup: "Welcome to vaani",
    recovery: "Reset your password",
    magiclink: "Sign in to vaani",
    invite: "You're invited",
    email_change: "Confirm your new email",
    email_change_current: "Confirm email change",
    email_change_new: "Confirm your new email",
    reauthentication: "Confirm it's you",
  };
  const ctas: Record<string, string> = {
    signup: "Confirm email",
    recovery: "Reset password",
    magiclink: "Sign in",
    invite: "Accept invite",
    email_change: "Confirm change",
    email_change_current: "Confirm change",
    email_change_new: "Confirm new email",
    reauthentication: "Confirm",
  };

  const subject = titles[action] ?? "vaani";
  const headline = headlines[action] ?? "vaani";
  const cta = ctas[action] ?? "Continue";

  const html = `<!doctype html>
<html><body style="margin:0;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#0d0b18;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff;padding:40px 16px;">
    <tr><td align="center">
      <table role="presentation" width="480" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid #e6e1f5;border-radius:24px;padding:40px 32px;">
        <tr><td style="font-family:Georgia,'Times New Roman',serif;font-size:32px;color:#0d0b18;padding-bottom:8px;">vaani</td></tr>
        <tr><td style="font-size:22px;font-weight:600;padding:16px 0 8px;">${headline}</td></tr>
        <tr><td style="font-size:15px;line-height:1.6;color:#6b6485;padding-bottom:24px;">
          Tap the button below to ${cta.toLowerCase()}. This link will expire shortly.
        </td></tr>
        <tr><td style="padding-bottom:24px;">
          <a href="${link}" style="display:inline-block;background:#6b21d6;color:#ffffff;text-decoration:none;padding:14px 24px;border-radius:12px;font-weight:500;font-size:15px;">${cta}</a>
        </td></tr>
        <tr><td style="font-size:13px;color:#a9a3c2;padding-bottom:8px;">Or use this code:</td></tr>
        <tr><td style="font-family:'SF Mono',Menlo,monospace;font-size:20px;letter-spacing:2px;color:#0d0b18;padding-bottom:24px;">${code}</td></tr>
        <tr><td style="font-size:12px;color:#a9a3c2;border-top:1px solid #f3f0fb;padding-top:16px;">
          If you didn't request this, you can safely ignore this email.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = `${headline}\n\n${cta}: ${link}\n\nOr use code: ${code}\n\nIf you didn't request this, ignore this email.`;
  return { subject, html, text };
}

export const Route = createFileRoute("/api/public/auth-email-hook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const hookSecret = process.env.SEND_EMAIL_HOOK_SECRET;
        const resendKey = process.env.resend || process.env.RESEND_API_KEY;
        if (!hookSecret) return new Response("hook secret not configured", { status: 500 });
        if (!resendKey) return new Response("resend api key not configured", { status: 500 });

        const webhookId = request.headers.get("webhook-id");
        const webhookTimestamp = request.headers.get("webhook-timestamp");
        const webhookSignature = request.headers.get("webhook-signature");
        if (!webhookId || !webhookTimestamp || !webhookSignature) {
          return new Response("missing webhook headers", { status: 401 });
        }

        const body = await request.text();
        if (!verifyStandardWebhook(hookSecret, webhookId, webhookTimestamp, webhookSignature, body)) {
          return new Response("invalid signature", { status: 401 });
        }

        let payload: AuthEmailPayload;
        try {
          payload = JSON.parse(body);
        } catch {
          return new Response("invalid json", { status: 400 });
        }

        const { subject, html, text } = renderEmail(payload);

        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: "vaani <onboarding@resend.dev>",
            to: [payload.user.email],
            subject,
            html,
            text,
          }),
        });

        if (!res.ok) {
          const detail = await res.text();
          console.error("Resend send failed:", res.status, detail);
          return new Response(`resend error: ${res.status}`, { status: 502 });
        }

        return Response.json({ success: true });
      },
    },
  },
});
