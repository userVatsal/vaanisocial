# vaani MVP Build Plan

A minimal, premium social platform for Bharat. Text-only posts (Vaaks), communities (Sabhas), profiles, and a clean home feed (Sansaar). Built on the existing TanStack Start + Lovable Cloud stack.

## 1. Foundation

### Design system (`src/styles.css`)
Replace default tokens with the vaani palette in oklch + semantic mappings:
- Backgrounds: `--bg #ffffff`, `--page #f7f5fc`, `--g1 #f3f0fb`, `--g2 #e6e1f5`
- Text: `--t1 #0d0b18`, `--t2 #6b6485`, `--t3 #a9a3c2`
- Accents: `--pu #6b21d6` (primary), `--pu2 #4338ca`, `--navy #13103c`, `--orange #f97316` (used sparingly)
- Radius: cards 24px, buttons 12px
- Shadows: soft, low-opacity purple-tinted
- Fonts: **Instrument Serif** (headlines), **DM Sans** (UI/body), loaded via Google Fonts in `__root.tsx` head
- Purple reserved for buttons, active tabs, focus rings, links — never as page background

### Layout shell
- `AppLayout` component: 3-col on desktop (left sidebar / center feed / right sidebar), single column on mobile with bottom nav
- Left sidebar: vaani wordmark, nav links (Home, Sabhas, Profile), prominent "Create Vaak" button
- Right sidebar: placeholder card (suggested Sabhas / "More coming soon")

## 2. Backend (Lovable Cloud)

Enable Lovable Cloud, then create schema via migration:

**Tables**
- `profiles` (id uuid PK → auth.users, username unique citext, name, bio, avatar_url, created_at)
- `posts` (id, user_id, content (≤280), reply_to nullable → posts.id, sabha_id nullable → sabhas.id, created_at)
- `likes` (id, user_id, post_id, unique(user_id,post_id))
- `reposts` (id, user_id, post_id, created_at, unique(user_id,post_id))
- `sabhas` (id, slug unique, name, description, creator_id, created_at)
- `sabha_members` (id, sabha_id, user_id, joined_at, unique(sabha_id,user_id))
- `follows` (id, follower_id, following_id, unique pair)

**RLS**: all enabled. Public read on profiles/posts/sabhas/counts; insert/delete restricted to `auth.uid() = user_id`. Username lowercased + format-validated.

**Trigger**: on `auth.users` insert → create `profiles` row using metadata (name, username) and a generated default avatar URL (DiceBear/initials-style, deterministic from username).

**Storage bucket** `avatars` (public) with RLS allowing users to upload/replace only their own folder `avatars/{user_id}/...`.

**Counts**: derived via SQL views or count queries (no denormalized columns in MVP).

## 3. Routes & pages

```
/                       Landing
/login                  Login
/signup                 Signup
/_authenticated/
  home                  Sansaar feed (tabs: Sansaar | Desh | Vishwa)
  sabhas                List + create Sabha
  sabhas/$slug          Single Sabha feed + join button
  profile/$username     Profile page (own or other)
  vaak/$id              Single Vaak + replies thread
  settings              Edit profile + avatar upload
```

- `_authenticated.tsx` layout gates protected routes (redirect to `/login`)
- Each public route has its own `head()` metadata
- Desh / Vishwa tabs render a calm "Coming soon" placeholder card

## 4. Features

### Auth
- Email + password (Lovable Cloud auth). Signup collects name, username, email, password.
- Username uniqueness checked client-side + DB constraint.
- `onAuthStateChange` wired in `__root.tsx` to invalidate router + queries.

### Profiles
- Default avatar = generated gradient/initials (deterministic from username) rendered as `<Avatar>` component fallback
- Settings page: optional upload to `avatars` bucket; on success update `profiles.avatar_url`
- Public profile shows: avatar, name, @username, bio, joined date, follower/following counts, user's vaaks tab

### Vaaks (posts)
- Composer: textarea with live character count, disabled at 280, primary purple button
- Card: avatar, name, @username, relative time, content, action row (reply, repost, like, share-disabled-for-now)
- Like: optimistic toggle via mutation
- Repost: separate `reposts` row; appears in feed with "🔁 reposted by @x" attribution; deduped if user has both original + repost
- Reply: opens composer prefilled context, creates post with `reply_to`; thread view on `/vaak/$id`
- Delete: own posts only, confirmation

### Sansaar feed
- Server fn returns posts (top-level + reposts from anyone) ordered by created_at desc, paginated
- React Query with infinite scroll or "Load more"

### Sabhas
- List page: all sabhas with member count + Join/Joined button
- Create: modal with name, slug (auto from name, editable), description
- Sabha page: header card (name, description, member count, Join button), composer (members only), feed of posts where `sabha_id = this`

## 5. Components (reusable)

`src/components/`
- `Avatar` (handles fallback generation)
- `VaakCard`, `VaakComposer`, `VaakThread`
- `SabhaCard`, `SabhaHeader`
- `AppLayout`, `LeftSidebar`, `RightSidebar`, `MobileBottomNav`
- `Button`, `Input`, `Textarea` — restyled shadcn primitives matching tokens
- `EmptyState`, `LoadingSpinner`

## 6. Landing page

Single column, generous whitespace.
- Nav: vaani wordmark left, Login + "Join Early Access" (purple) right
- Hero: serif headline "The social internet for Bharat.", DM Sans subhead, primary CTA → `/signup`
- Small tagline strip: "वाणी — The Voice of Bharat"
- 3 minimal feature cards: Vaak / Sabha / Sansaar
- Footer: copyright + minimal links

## Out of scope (per spec)
Video, livestream, marketplace, payments, ads, AI moderation, commerce, monetization, translation, launch pad. Desh + Vishwa tabs are placeholders only.

## Technical notes
- Stack: TanStack Start (existing) + Lovable Cloud (Supabase managed). Not Next.js — equivalent SSR/server-fn capability.
- Data access via `createServerFn` with `requireSupabaseAuth` for mutations; public reads via admin-elevated server fns scoped by query.
- Avatars: hybrid — generated default on signup via trigger, user can upload later in Settings.
- Reposts included in MVP as requested.

## Build order
1. Enable Lovable Cloud + run schema migration + storage bucket
2. Design tokens + fonts + layout shell
3. Auth pages + protected layout
4. Profile page + settings/avatar upload
5. Vaak composer + Sansaar feed + like/reply/repost/delete
6. Sabhas (list, create, page, post in sabha)
7. Landing page polish
