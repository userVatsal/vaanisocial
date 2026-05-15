## Where vaani stands today

**Built (Phase 1 foundation):**
- Auth (email + password), protected `_app` layout
- Profiles, Vaaks (post/reply/like/repost/delete), Sansaar feed, Sabhas (list/create/feed)
- Design system: Instrument Serif + DM Sans, purple accent palette
- Landing page, login/signup
- Lovable Cloud schema with RLS on all tables

**Open from prior thread:**
- Email verification is still routed through Lovable's managed pipeline with default templates. Branded auth email scaffolding requires a sender domain.

---

## What's left — scoped to Phase 1 (Social Foundation) MVP polish

### 1. Email verification — finish the loop
- Set up a sender email domain (vaani-branded)
- Scaffold branded auth email templates (signup, magic link, recovery, email change) with vaani identity
- Remove the unused Resend route (`src/routes/api/public/auth-email-hook.ts`) and the `resend` secret reference
- Verify end-to-end: signup → branded email → `/auth/confirm` → logged in

### 2. Profile completeness
- **Settings page** (`/settings`) — edit name, bio, upload avatar
- Storage bucket `avatars` with per-user folder RLS
- Wire avatar upload to update `profiles.avatar_url`
- Show joined date and follower/following counts on profile pages
- Implement Follow / Unfollow button on `profile.$username`

### 3. Vaak thread depth
- `/vaak/$id` already exists — verify replies render as a proper thread (parent context + nested replies)
- Reply composer prefilled with `reply_to`
- Optimistic like/repost states, toast on delete

### 4. Sabhas polish
- Member count + Join/Leave button on Sabha cards and header
- Restrict composer on Sabha page to members only
- Empty states for Sabhas with no posts

### 5. Landing & SEO
- Per-route `head()` metadata (title, description, og:image) for `/`, `/login`, `/signup`, `/sabhas`
- Single H1 per page, semantic HTML pass
- Canonical tags

### 6. Empty states & loading
- `EmptyState` component for empty feeds, no Sabhas, no replies
- Skeleton loaders on feed and profile

### 7. Quality pass
- Mobile bottom nav verification at 889px and below
- 404 + error boundaries on all routes with loaders
- Rate-limit / character-count edge cases on composer

---

## Explicitly out of scope (later phases per your canvas)

- Phase 2: Indic translation, regional language UI
- Phase 3: Launch Pad, company profiles, founder verification
- Phase 4: Ad network, Vaani Blue subscriptions, sponsored Vaaks, analytics
- Civic Quality Score (CQS) ranking model
- Desh / Vishwa tabs (placeholders stay as "Coming soon")
- AI moderation, recommendation engine

---

## Suggested build order

1. Email domain + branded auth templates (unblocks real signup flow)
2. Settings page + avatar upload (Profile completeness)
3. Follow/unfollow + counts
4. Sabha join/leave + member-gated composer
5. Vaak thread + empty/loading states
6. SEO metadata pass

## Technical notes

- Use `email_domain--setup_email_infra` then `email_domain--scaffold_auth_email_templates`; deploy `auth-email-hook` edge function
- Avatar storage: bucket `avatars` (public), RLS scoped to `auth.uid()::text = (storage.foldername(name))[1]`
- Follows table already exists with correct RLS — just needs UI + server fns
- All new server-side logic via `createServerFn` with `requireSupabaseAuth`, not edge functions
