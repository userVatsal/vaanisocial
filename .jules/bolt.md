## 2025-05-18 - Centralized Auth Session
**Learning:** Each `supabase.auth.onAuthStateChange` listener adds overhead and can lead to coordinated but redundant re-renders across the app if multiple components use a hook that creates a new listener. In this app with 28+ components using `useSession`, this was a significant optimization opportunity.
**Action:** Centralize the auth listener in a `SessionProvider` and share the state via Context.

## 2025-05-18 - VaakCard Memoization
**Learning:** `VaakCard` is the most rendered component in feeds. Inline array props like `invalidateKeys={[["feed"]]}` cause `React.memo` to fail because of reference changes.
**Action:** Use stable constants for array props and implement custom comparison for structural equality in `React.memo`.
