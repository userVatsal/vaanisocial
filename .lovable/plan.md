# Ship vaani as an installable PWA (Android + iOS)

Goal: let users tap "Add to Home Screen" on Android (Chrome) and iOS (Safari) and launch vaani like a native app — fullscreen, with its own icon and splash. Backend stays on the live vaani.life Lovable Cloud. No app store submission, no service worker (to keep the Lovable preview stable and avoid stale-cache issues).

## What gets added

1. **Web app manifest** — `public/manifest.webmanifest`
   - `name`: "vaani — social for India"
   - `short_name`: "vaani"
   - `start_url`: "/home"
   - `scope`: "/"
   - `display`: "standalone"
   - `background_color`, `theme_color` from the vaani palette (purple `#7c3aed` / paper bg)
   - `orientation`: "portrait"
   - `categories`: ["social"]
   - `lang`: "en-IN"
   - Full `icons[]` array (192, 256, 384, 512 + 512 maskable)

2. **App icons** — generated via imagegen (vaani "v" mark on brand purple)
   - `public/icons/icon-192.png`
   - `public/icons/icon-256.png`
   - `public/icons/icon-384.png`
   - `public/icons/icon-512.png`
   - `public/icons/icon-maskable-512.png` (safe zone padded)
   - `public/icons/apple-touch-icon.png` (180×180, no transparency — iOS requirement)

3. **iOS-specific meta tags** — added to `src/routes/__root.tsx` head
   - `apple-mobile-web-app-capable` = yes
   - `apple-mobile-web-app-status-bar-style` = default
   - `apple-mobile-web-app-title` = vaani
   - `<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">`
   - `<link rel="manifest" href="/manifest.webmanifest">`
   - `<meta name="theme-color" content="#7c3aed">`

4. **Tiny install hint** — `src/components/install-prompt.tsx`
   - Captures the `beforeinstallprompt` event on Android/Chrome and shows a dismissible "Install vaani" banner at the bottom of `_app` once per user (localStorage flag).
   - On iOS Safari (no beforeinstallprompt), shows a one-time hint: "Tap Share → Add to Home Screen."
   - Hidden inside Lovable preview iframes and on desktop.

## What is intentionally NOT added

- **No service worker / vite-plugin-pwa.** The Lovable preview iframe breaks badly with SWs (stale builds, navigation interception). The user explicitly chose PWA-installable, not offline-capable. The proxy already sets correct cache headers on `manifest.webmanifest`.
- **No offline mode.** Network is required — same as today.
- **No push notifications.** Web Push needs a service worker + VAPID keys + per-platform setup; out of scope for v1. Can be added later if requested.
- **No native wrapper** (Capacitor / React Native). User chose PWA.

## Technical details

- All current web features already work in standalone mode (TanStack Router, Supabase auth, image upload, AI composer, agents, communities, messages, notifications, settings) — nothing functional changes.
- `start_url: "/home"` so the installed app opens straight into the feed; unauthenticated users will get redirected to `/login` by the existing `_app` guard.
- Icons generated with `imagegen` (premium) using the existing brand: purple `#7c3aed` background, white serif "व" or "v" mark, rounded for maskable safe zone.
- iOS pins manifest fields at install time — documented but no action needed for v1.
- After implementation: publish the app (frontend changes require an Update click), then on a phone open https://vaani.life → menu → Add to Home Screen.

## Files touched

- new: `public/manifest.webmanifest`
- new: `public/icons/icon-{192,256,384,512}.png`, `icon-maskable-512.png`, `apple-touch-icon.png`
- new: `src/components/install-prompt.tsx`
- edit: `src/routes/__root.tsx` (head tags)
- edit: `src/routes/_app.tsx` (mount `<InstallPrompt />`)
