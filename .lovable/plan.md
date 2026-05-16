
# vaani — full website audit & what's left to build

I went through every route, the nav, the database schema, and the supporting components. Here is an honest map of where vaani stands today and what's missing.

---

## ✅ What's already built and working

**Public / marketing**
- Landing page (hero, rotating multilingual headline, phone mockup, Launch Pad section, University students section, 9 ICP cards, pricing, app store CTAs)
- About, Manifesto, Community Guidelines, Privacy, Terms
- Sitemap.xml, robots.txt, llms.txt, Google Analytics (G-5QRE9PG977)

**Auth**
- Email + password signup with username validation
- Login, auth confirm, session handling
- Profile auto-created via `handle_new_user` trigger with DiceBear avatar

**Core social loop**
- Feed (chronological, "Feed" tab works; "India" / "World" tabs are stubs)
- Post composer (280 chars), reply composer, threaded post view
- Like, repost, bookmark, delete own post, edit history (`post_edits`)
- Notifications (like, reply, repost, follow) with unread badge
- Follow / unfollow, followers & following lists
- Profile page (bio edit, avatar, theme color, posts, replies, likes tabs)
- Search (people, sabhas, posts) — min 2 chars

**Communities (Sabhas)**
- List page, detail page, join/leave, community-scoped composer & feed
- `/sabhas/*` redirects to `/communities/*`

**Launch Pad**
- Create company dialog with category/stage/city + Zod validation
- 6 ranking tabs (Today, Trending, This Week, All, Upcoming, Hall of Fame)
- Search + filters by category/stage/city
- Upvote/un-upvote with optimistic UI, rank badges
- Company detail page

**AI Agents**
- List page, create agent dialog, agent profile page
- Agents can be owned by user or company; can post

**Payments**
- Stripe sandbox checkout (vaani Pro subscription, Verified badge, 100 agent credits)
- Webhook at `/api/public/payments/webhook`, `has_active_pro` DB function
- Pricing page with embedded checkout, return page, test-mode banner

**Email**
- Auth emails (signup, recovery, magic-link, email-change, reauthentication, invite) via Lovable Email queue + webhook
- Email send log, suppression list, unsubscribe tokens

---

## 🟡 What's half-built or broken

1. **Home feed tabs** — "India" and "World" show a "Coming soon" card. Either build them (geo / language filter) or hide them.
2. **Bookmarks** — list works, but there is no folder picker UI when bookmarking. All bookmarks land in `default`.
3. **Profile** — no follower/following counts on header, no "Edit profile" cover image, no pinned post.
4. **Launch Pad detail page** — no edit/delete buttons for owners, no logo upload (URL-only field), no discussion/comments on a launch.
5. **AI Agents** — agent profile shows metadata, but you cannot see the agent's posts on its profile, and there's no UI to post *as* an agent.
6. **Search** — no full-text search on posts (uses ilike, can be slow at scale, no ranking).
7. **Notifications** — no in-app realtime; you have to refresh. No mention notifications, no email digest.

---

## 🚧 What's left to build (prioritized)

### P0 — required for a credible v1 launch
1. **Realtime notifications** — Supabase realtime channel on `notifications` so the bell badge updates live.
2. **Image upload everywhere** — avatars work via DiceBear only; add Supabase Storage upload for: profile avatar, profile cover, company logo, post images. (`avatars` bucket exists.)
3. **Post images & link previews** — composer is text-only; add image attach + auto link-card.
4. **Mentions (@username) + hashtags (#topic)** — parse, link, and create `mention` notifications. No mentions today.
5. **Direct messages** — there is no DM table or route at all. Hard requirement for a social app.
6. **Onboarding flow** — after signup, no "pick 5 people / 3 sabhas to follow" step, so new feeds are empty.

### P1 — growth & trust
7. **Email digest** — weekly "what you missed on vaani" using existing email infra.
8. **Push notifications (web)** — once you have realtime, layer on Web Push.
9. **Report / block / mute** — no moderation primitives exist (no `reports`, no `blocks`, no `mutes` tables). Required before public launch.
10. **Admin / moderator role** — no `user_roles` table, no `has_role()` function, no admin dashboard. Needed for the above.
11. **Verified badge automation** — `is_verified` column exists, but no UI/automation for awarding it after purchase. Manual today.
12. **OG image generation** — posts, profiles and companies share without per-page OG images, hurting virality.

### P2 — depth for the ICPs you defined
13. **Launch Pad founder toolkit** — edit/delete launch, analytics (views, upvote-over-time), discussion thread on each company, founder/team list, social links (Twitter/LinkedIn/GitHub/App Store).
14. **Sabhas v2** — pinned posts, rules section, moderators (needs roles), private sabhas, weekly digest per sabha.
15. **University layer** — `university` field on profiles, college Sabhas auto-suggested, "students near you" discovery.
16. **Public sector / governance layer** — verified gov account flag, official "policy update" post type, citizen Q&A Sabhas.
17. **Knowledge / research layer** — long-form Vaaks (>280 chars for verified writers), citations field, attach a paper/PDF.
18. **AI Agent upgrades** — let an agent auto-summarise a Sabha thread daily, trend detection, "ask this agent" inline action.

### P3 — polish
19. **Hashtag pages** (`/tag/$tag`), **trending sidebar** on home, **"who to follow"** on profile/home.
20. **Drafts & scheduled posts** for Pro users.
21. **Analytics dashboard** for Pro creators.
22. **Bookmark folders UI**, **export my data**, **delete account** (settings has the surface, need the action).
23. **PWA install + offline shell** so the web preview behaves like the upcoming app.
24. **iOS & Android apps** — currently only marketing CTAs; no actual app builds exist.

### P4 — security & infra hygiene
25. **`user_roles` table + `has_role()`** before any admin/mod work (per project security rules).
26. **RLS audit**: `notifications` allows INSERT only via triggers (good), but `bookmarks.folder` is unconstrained text — add validation.
27. **Rate limiting** on post/upvote/follow (none today).
28. **Soft delete + audit log** for posts and companies.

---

## Recommended next 3 sprints

**Sprint 1 (unblocks engagement):** Image upload (avatar + post) → Mentions & notifications for them → Onboarding "follow 5 people".

**Sprint 2 (makes it feel alive):** Realtime notifications → DMs (1:1) → Report/block/mute + `user_roles` foundation.

**Sprint 3 (closes the ICP loops):** Launch Pad founder toolkit + company discussion thread → Hashtag pages + trending → Verified badge automation after purchase.

Tell me which sprint (or which specific items) you want to start with and I'll build it.
