## 2025-05-15 - Centralized Session Management & Feed Optimization

**Learning:** Centralizing Supabase session management via a Context Provider eliminates redundant 'onAuthStateChange' listeners across the app, significantly reducing unnecessary state updates and potential race conditions during auth transitions. Additionally, custom React.memo comparison for feed components (VaakCard) is essential when props like 'invalidateKeys' are passed as inline arrays, as they would otherwise cause re-renders on every parent render due to reference changes.

**Action:** Always prefer a centralized SessionProvider for Supabase auth. When memoizing list items, ensure structural equality checks for array/object props if they are commonly passed as literals.
