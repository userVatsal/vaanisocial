# Plan: English Renaming + Landing Page Rebuild

## Part 1 — Rename Indic UI terms to English

Proposed mapping (most natural fit; flag in chat if you want different words):

| Indic | English | Notes |
|---|---|---|
| Vaak | Post | the unit of content |
| Sabha | Community | groups |
| Sansaar | Feed | main timeline tab + page title |

**Scope**: UI strings, page titles, nav labels, button copy, empty states, meta tags, email templates. **Database column/table names stay as-is** (`posts`, `sabhas`, etc.) — pure code-side rename, no migration. Internal function names (`fetchSansaarFeed`) get renamed for consistency.

### URL routes
- `/sabhas` → `/communities` (rename route files, add redirect from old paths)
- `/sabhas/$slug` → `/communities/$slug`
- `/vaak/$id` → `/post/$id`
- `/home` stays (it's the feed)

### Files touched
- `src/components/app-layout.tsx` — nav labels (Sansaar→Feed, Sabhas→Communities)
- `src/routes/_app/home.tsx` — tab labels, h1, meta title, query keys
- `src/routes/_app/vaak.$id.tsx` → `src/routes/_app/post.$id.tsx`
- `src/routes/_app/sabhas.index.tsx` → `communities.index.tsx`
- `src/routes/_app/sabhas.$slug.tsx` → `communities.$slug.tsx`
- `src/components/vaak-card.tsx`, `vaak-composer.tsx`, `composer-dialog.tsx` — copy only ("Post your Vaak" → "Post")
- `src/lib/vaaks.ts` — rename `fetchSansaarFeed` → `fetchFeed`, update all callers
- `src/routes/_app/search.tsx`, `notifications.tsx`, `profile.$username.tsx` — string updates
- `src/routes/about.tsx`, `manifesto.tsx`, `privacy.tsx` — replace term references
- `src/lib/email-templates/signup.tsx` — copy update
- `src/routes/index.tsx` — landing (covered in Part 2)

Add 2 lightweight redirect routes so old links don't 404:
- `src/routes/_app/sabhas.index.tsx` (kept as redirect to `/communities`)
- `src/routes/_app/vaak.$id.tsx` (kept as redirect to `/post/$id`)

## Part 2 — Landing Page Rebuild (`src/routes/index.tsx`)

Reposition from generic social app → **India's social internet for conversations, communities, and startups**. Keep current dark/serif aesthetic; expand sections.

### New section structure
1. **Hero** — Tagline: "The Voice of Bharat." Sub: "India's social platform for meaningful conversations, communities, and startups." Primary CTA: Join the conversation. Secondary: Read the manifesto.
2. **Problem strip** — 3 short lines: foreign-built feeds, toxic engagement loops, no home for Indian languages or Indian startups.
3. **What you can do** — 3 cards: Post (text-first), Community (Sabhas reframed as topic communities), Feed (chronological + follows, no rage algorithm).
4. **For Startups — Launch Pad** (new section) — founder profiles, company pages, early-adopter discovery. "Coming soon" badge since Phase 3 isn't built yet.
5. **Built for Bharat** — Indian language support roadmap (Phase 2 scaffold), AI translation note.
6. **Principles** — 4 short tiles: Conversations over outrage · Communities over algorithms · Bharat-first · Independent infrastructure.
7. **Who it's for** — chips: Students · Founders · Developers · Creators · Diaspora.
8. **Roadmap teaser** — 4 phases (Social Foundation ✓ shipping · Bharat Languages · Launch Pad · Independent Ad Network).
9. **Final CTA** — Sign up + footer (already exists, keep links).

### SEO
- Title: "vaani — The Voice of Bharat"
- Meta desc: "India's social platform for meaningful conversations, communities, and startups. Built for Bharat, in Bharat."
- Single H1 in hero, semantic `<section>` per block.

### Visual approach
Reuse existing tokens from `src/styles.css` (no new colors). Add subtle section dividers, use serif for section headers matching current hero. Keep mobile-first; current viewport is 889px so test breakpoint there.

## Out of scope
- No DB renames or migrations
- No new features (Launch Pad stays "coming soon" card; not building company tables this turn)
- No translation/i18n wiring
- Email template visual redesign — copy-only updates

## Open question (won't block — defaults shown above)
If you'd prefer different English words (e.g. Vaak→**Voice**, Sabha→**Circle**, Sansaar→**Home**), tell me before approving and I'll swap them in.
