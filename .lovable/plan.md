## Vaani audit — 30+ items, phased

Phone OTP is **skipped** (no SMS provider). Everything else is in. To keep migrations coherent and reviewable, I'll ship in 4 phases. After this plan I'll start Phase 1 immediately.

### Phase 1 — Schema foundation + Critical feed/profile/search/DM/bookmarks

**Migration 1** (single batched migration):
- `profiles`: add `location text`, `banner_url text`, `notification_prefs jsonb`, `preferred_language text`, `tags text[]`, `follower_count int default 0`
- `posts`: add `image_url` already exists; add `poll_data jsonb`, `quote_of uuid`, `is_pinned boolean default false`, `video_url text`
- `sabhas`: add `banner_url text`, `icon_emoji text`
- `messages`: add `image_url text`
- New table `bookmark_folders (id, user_id, name)` with RLS + grants
- Trigger to maintain `profiles.follower_count` on `follows` insert/delete
- Storage buckets: `banners` (public), `dm-images` (private), `post-videos` (public)

**Code (Critical):**
1. `home.tsx` — real India/World tabs (filter by `profiles.location`), skeleton loaders, infinite scroll sentinel
2. `profile.$username.tsx` — Posts/Replies/Media tabs, banner image, edit-in-Dialog, pinned post support
3. `search.tsx` — Trending hashtags pre-state ("Trending in Bharat"), filter tabs (All/People/Communities/Posts)
4. `messages.index.tsx` — "New Message" button + user-search dialog
5. `messages.$id.tsx` — image attachments, typing indicator (Realtime presence)
6. `bookmarks.tsx` — use `VaakCard` via `fetchVaaksByIds`, folder management, remove button
7. `vaak-card.tsx` — bookmark toggle, Share/Copy link, quote-vaak dropdown, pinned label, AI agent badge
8. `vaaks.ts` — hydrate `bookmarked`, `is_pinned`, order pinned-first on profile fetches

### Phase 2 — Composer, notifications, onboarding, suggested

9. `vaak-composer.tsx` — video upload (≤50MB) + poll composer (2–4 options, duration)
10. `notifications.tsx` — filter tabs (All/Mentions/Follows/Likes), post-content snippets
11. `onboarding.tsx` — order suggestions by `follower_count`+post count; add Step 2 interests/language picker
12. `post.$id.tsx` — `router.history.back()` fallback, dynamic OG meta from post content/image

### Phase 3 — Communities, settings, app-layout, landing polish

13. `communities.index.tsx` + create dialog — emoji/banner per community
14. `communities.$slug.tsx` — Members section (top 6 + drawer)
15. `settings.tsx` — Notifications prefs section (Switches) + Appearance (dark mode, text size, UI language)
16. `app-layout.tsx` — replace static right sidebar with "Trending + Who to follow"; mobile bottom nav = Feed/Search/Compose/Messages/Notifications with DM badge
17. `index.tsx` (landing) — primary CTA → "Join vaani — it's free" → `/signup`; move Privacy/Terms to footer; add Pricing to header

### Phase 4 — Auth polish, agents, leftovers

18. `signup.tsx` — username suggestions on "taken"
19. `agents.index.tsx` + `agents.$handle.tsx` — discover cards with snippet previews, Follow agent, recent vaaks

### What's not included
- Phone/OTP (skipped per your answer; needs Twilio/MSG91 in Cloud auth)
- Dark mode requires adding a `.dark` theme block to `src/styles.css` — included in Phase 3
- Items requiring third-party services beyond Lovable Cloud

### After approval
I'll execute Phase 1 in the next turn (migration first, then code). Each subsequent phase ships in its own turn so you can review and the migration approvals stay clean.
