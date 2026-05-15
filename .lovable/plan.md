# vaani — Remaining Build Plan

Scoped to what we can ship now (Phase 1 + scaffolding for Phase 2/3). Each item is sized to be implementable; deeper strategy work (ad network, AI moderation, civic quality scoring) is flagged as later-phase.

## What already exists

- Auth: signup, login, email verification (`/auth/confirm`)
- App shell (`_app` layout) with: `/home` (feed), `/vaak/$id`, `/sabhas`, `/sabhas/$slug`, `/profile` and `/profile/$username`
- Email pipeline (branded auth emails via notify.vaani.life)

---

## Phase 1 — Social Foundation polish (build now)

### 1. Public landing & marketing
- `/` — hero, value prop ("Voice of Bharat"), feature highlights (Vaaks, Sabhas, Launch Pad teaser), CTA to signup
- `/about` — mission, founder note, India-first philosophy
- `/manifesto` — short cultural positioning page (Bharat-first principles)
- Per-route `head()` metadata, single H1, canonical, og:image

### 2. Settings & profile completeness
- `/settings` — profile fields (name, bio, location, website), avatar upload to `avatars` bucket (per-user RLS folder)
- `/settings/account` — email, password change, delete account
- `/settings/notifications` — toggles (no delivery yet, just preferences)
- Follow / unfollow + follower/following counts on profile pages

### 3. Vaak (post) depth
- Reply composer prefilled with `reply_to`, threaded replies render as a tree
- Optimistic like / repost
- Delete own Vaak with toast + soft-delete
- Character counter + rate-limit handling
- Share sheet with deep link

### 4. Sabhas (communities) depth
- Member count + Join / Leave button
- Member-gated composer on Sabha page
- Sabha rules / about tab
- Sabha discovery: trending + "for you" empty state
- Create Sabha flow (`/sabhas/new`) with slug check

### 5. Search & discovery
- `/search` — unified search across Vaaks, Sabhas, profiles (Postgres FTS)
- `/explore` — trending Vaaks + suggested Sabhas + suggested people

### 6. Notifications
- `/notifications` — likes, replies, follows, Sabha activity (in-app only for now)
- Badge in nav with unread count

### 7. Quality pass
- Empty states + skeleton loaders across feed, profile, Sabha
- 404 + error boundaries on every route
- Mobile bottom nav (current viewport is 889px — verify breakpoints)
- SEO sweep (title, description, og, canonical) on every public route
- Legal: `/privacy`, `/terms`, `/community-guidelines`

---

## Phase 2 — Bharat Language Layer (scaffold now, ship later)

- Language preference in settings (English / Hindi / Bengali / Tamil / Telugu / Marathi / Gujarati / Kannada / Malayalam / Punjabi)
- "Translate this Vaak" button (wired to Lovable AI Gateway → google/gemini-2.5-flash for now; swap to IndicTrans2 later)
- Compose-time language tag on Vaaks
- UI string i18n scaffolding (no full translation yet)

## Phase 3 — Startup Commerce Layer (scaffold)

- `/launchpad` — directory of company profiles
- `/launchpad/$slug` — company profile (logo, tagline, founders, links, "follow company")
- `/launchpad/new` — claim/create company
- Founder verification badge (manual review flag in DB)

## Phase 4 — Monetization (later, NOT in this build)

Vaani Blue subscriptions, sponsored Vaaks, Sabha sponsorships, ad network, market research campaigns, API licensing — deferred.

---

## Explicitly out of scope for this round

- AI moderation pipeline / civic quality score (CQS) ranking model
- Recommendation engine beyond simple recency + follows
- Desh / Vishwa tabs
- Full Indic translation (only the button + AI gateway fallback)
- Payments, ads, subscriptions

---

## Suggested build order

1. Public landing + about + legal pages (SEO foundation)
2. Settings + avatar + follow/unfollow
3. Vaak thread depth + optimistic states
4. Sabhas join/leave + member-gated compose + create flow
5. Notifications + search + explore
6. Empty states, skeletons, 404s, mobile nav polish
7. Phase 2 language scaffolding
8. Phase 3 Launch Pad scaffolding

## Technical notes

- New tables likely needed: `follows`, `notifications`, `sabha_members`, `companies`, `company_members`, `vaak_likes`, `vaak_reposts` (if not present)
- All writes via `createServerFn` with `requireSupabaseAuth`
- Storage: `avatars` (exists, public), add `company-logos` (public)
- Realtime: enable on `notifications` and `vaak_likes` for live counts
- Translate button uses Lovable AI Gateway (`google/gemini-2.5-flash`) — no extra API key

Pick a starting point and I'll begin implementing.
