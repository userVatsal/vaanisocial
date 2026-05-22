
## Scope of this pass

I'll ship all 26 fixes from the audit, grouped by area. A few honest notes upfront so you're not surprised:

- **Real-time username availability check (#12)** needs a DB lookup on every keystroke. I'll wire it against `profiles.username` with a 400ms debounce — green tick / red cross as you type.
- **Distinct OG images (#25)** — I'll generate 5 branded variants (Home, About, Manifesto, Pricing, Launch Pad), each text-first, vaani purple, with the page name.
- **Mailbox liveness (#26)** — I can't verify your inbox from inside the app. I'll flag it in chat and leave the addresses as-is in the legal pages; you confirm forwarding on the email provider side.
- **Loading screens on /launchpad, /communities, /pricing (#14)** — these already render for authed users. The bug is that unauthed visitors get a blank `Loading…`. I'll add an unauthenticated fallback (page structure + "Sign in to explore" CTA) instead of full SSR, since these screens are user-data heavy.

---

## 1. Landing page (`src/routes/index.tsx`)

- Hero headline → **"The social platform for India, and the world."**
- Remove the duplicate "Knowledge & thought leaders" card.
- "Download App" nav button + App Store / Play Store buttons → open a small modal: *"iOS & Android apps coming soon — join the web preview now"* with a CTA to `/signup`.
- Remove the **LIVE** badge next to "Built for India" (replace with subtle "Early Access" chip).
- Language pills → smooth-scroll to the "Bharat-language" section; if no such section, make them non-interactive visual chips (cursor-default, no hover lift) so they read as decorative.
- Top announcement banner CTA → reword to *"We're onboarding the founding cohort →"* linking to `/manifesto`, so it's distinct from the hero `/signup` CTA.

## 2. Login (`src/routes/login.tsx`)

- Add **Sign in with Google** button + "or" divider above the form (uses `lovable.auth.signInWithOAuth("google", ...)`).
- Add **vaani logo + welcome line** ("Your voice. Your language. Welcome back.") inside the form card.
- Add **Forgot password?** link → new `/forgot-password` route that calls `supabase.auth.resetPasswordForEmail`.
- Inline error state in red under the submit button on failed login.
- New `/reset-password` route to complete the recovery flow.

## 3. Signup (`src/routes/signup.tsx`)

- **Confirm password** field with mismatch validation.
- **Password strength meter** (weak / medium / strong) with live bar.
- **Username availability** check — debounced query against `profiles.username`, green tick / red cross.
- **Terms checkbox** — required, disables Create Account until checked.
- Same Google sign-in option as login.

## 4. App pages with broken unauthed state

- `/launchpad`, `/communities`, `/pricing` — wrap the route body so that when `useSession()` returns no user (and not loading), we render a static structured shell + "Sign in to explore" CTA, instead of an indefinite `Loading…`.
- Add `head()` with canonical, title, description to all three.
- `/sabhas` — make this the canonical URL (drop the redirect; render the communities UI directly under `/sabhas`). Update internal links.

## 5. About (`src/routes/about.tsx`)

- Add **The Team** section (founder name, role, one-line bio, avatar placeholder).
- Add an honest traction line in "Where we are" ("Our founding cohort is being onboarded through May–June 2026.").

## 6. Privacy (`src/routes/privacy.tsx`)

- Clarify legal entity: *"vaani is operated by Vaani Social Ltd., incorporated in England & Wales, part of Vats Ventures."*
- Add **DPDP Act 2023** section for Indian users.
- Add **UK/EU GDPR** section.
- Add **data retention**: 30 days after account deletion.

## 7. Terms (`src/routes/terms.tsx`)

- Add UK/EU jurisdiction note.
- Add informal-first dispute resolution clause.

## 8. SEO / OG images

- Generate 5 distinct OG images (1200×630) for Home, About, Manifesto, Pricing, Launch Pad.
- Wire each page's `head()` to its own `og:image` and `twitter:image`.

## 9. Confirmation message I'll send after

- Note that `hello@vaani.life` and `safety@vaani.life` need to be verified by you as live inboxes — I can't check that from here.

---

## Files touched

- Edit: `src/routes/index.tsx`, `src/routes/login.tsx`, `src/routes/signup.tsx`, `src/routes/about.tsx`, `src/routes/privacy.tsx`, `src/routes/terms.tsx`, `src/routes/_app/launchpad.index.tsx`, `src/routes/_app/communities.index.tsx`, `src/routes/_app/pricing.tsx`, `src/routes/_app/sabhas.index.tsx`, `src/routes/manifesto.tsx`
- Create: `src/routes/forgot-password.tsx`, `src/routes/reset-password.tsx`, `src/components/coming-soon-modal.tsx`, `src/components/unauth-gate.tsx`, `src/components/password-strength.tsx`, `src/lib/username.functions.ts`, plus 5 OG images under `public/og/`.

This is a large pass — probably 25–35 minutes of edits + image generation. Approve and I'll execute end-to-end.
