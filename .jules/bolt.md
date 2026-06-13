## 2025-05-22 - [Consolidated useSession Auth Listeners]
**Learning:** The `useSession` hook was previously used in over 70 components, each creating its own Supabase `onAuthStateChange` listener and fetching the session. This caused significant redundant overhead and multiple state updates for a single auth event.
**Action:** Consolidate auth listeners into a single `SessionProvider` at the root and update `useSession` to consume this context. Reduced listeners from N to 1.
