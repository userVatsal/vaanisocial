
# Logged-in app — what's built vs. what's missing

## What exists today (post-login)

Routes under `/_app` that an authenticated user can reach:

| Route | Status |
|---|---|
| `/home` (Feed) | Built — chronological feed of posts |
| `/search` | Built — searches profiles, communities, posts |
| `/communities` + `/communities/$slug` | Built — list, view, join |
| `/notifications` | Built — follows/likes/reposts/replies + unread badge |
| `/profile/$username` + `/profile` | Built — profile, follow button |
| `/post/$id` | Built — single post + replies |
| Compose post | Built — global composer dialog |

App shell (`AppLayout`): left nav (Feed, Search, Communities, Notifications, Profile), Create Post CTA, mobile bottom bar, sign out.

## Mapping the canvas to the product

Canvas calls for a 4-phase build. Here is what the logged-in product still needs.

### Phase 1 — Social Foundation (almost done)

Missing pieces that belong here:

1. **Profile editing** — no `/settings/profile` page. Users can't change name, bio, avatar after signup.
2. **Following / followers lists** — follow counts likely shown but no page to browse who follows whom.
3. **Like / repost / reply UI on posts** — DB tables and notification triggers exist; need to confirm buttons are wired in `vaak-card`. (Will verify during build.)
4. **Community creation flow** — `sabhas` table allows insert, but no "Create community" page in UI.
5. **Bookmarks / saved posts** — not in schema, common Phase 1 expectation.
6. **Account settings** — change email, password, sign out of all sessions, delete account (canvas mentions "Account deletion systems").

### Phase 2 — Bharat Language Layer

Nothing user-facing exists yet. Needs:

1. **Language preference in profile** — primary language + languages I read.
2. **"Translate this post" button** — calls Lovable AI Gateway (Gemini) to translate to the user's primary language.
3. **Compose-in-script helper** — input language switcher in composer.
4. **Feed filter by language** — show posts in selected languages.
5. **Localized UI strings** for the top ~5 languages (Hindi, Tamil, Telugu, Bengali, Marathi) — can be deferred.

### Phase 3 — Launch Pad (startups)

Landing page already advertises this as "coming soon". Needs full build:

1. **Companies table + RLS** — name, slug, tagline, description, website, logo, founder_id, launch_date, status.
2. **Company pages** — `/launchpad`, `/launchpad/$slug`.
3. **Founder verification flag** on profiles.
4. **"Launching today" feed** — chronological list of new launches.
5. **Upvote / early-adopter signal** on companies.
6. **Changelog / updates** posted by founders.

### Phase 4 — Monetization (later — out of scope for this build)

Vaani Blue subscriptions, sponsored posts, ad network, analytics. Skip for now.

### Cross-cutting gaps

- **Onboarding flow** after first signup — pick interests, follow 5 people, join 3 communities. Today the user lands on an empty feed.
- **Empty states** on Feed / Search / Notifications — confirm and improve.
- **Report / block** for posts and users (canvas mentions moderation).
- **Civic Quality Score (CQS)** — canvas key metric, but defer unless user wants it now.

## Proposed build order

Suggesting we work in this sequence — each step is a separately approvable plan:

```
Step 1  Onboarding + profile editing + account settings
Step 2  Verify and polish like/repost/reply + bookmarks
Step 3  Community creation flow
Step 4  Language layer: translate button + language preference
Step 5  Launch Pad MVP: companies table, list page, company page,
        founder verification, launching-today feed
Step 6  Reporting / blocking + onboarding interests
```

## Open questions before I write the next plan

1. Of the gaps above, which feels most urgent — **onboarding + settings**, **Launch Pad**, or the **language layer**?
2. For Launch Pad: should anyone be able to list a company, or only **verified founders** (manual review)?
3. Do you want **bookmarks** in Phase 1, or is that fine to defer?
4. Should the **translate button** translate inline (replace post text) or show the translation below the original?

Tell me the priority order and I'll write the implementation plan for the first slice.
