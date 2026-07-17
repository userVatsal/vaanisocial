# Bolt's Journal — Critical Learnings

## 2025-05-18 - Stabilizing array props for React.memo & TypeScript type casting
**Learning:**
- `React.memo` is completely bypassed if array props (such as `invalidateKeys`) are passed as inline array literals (e.g., `invalidateKeys={[["feed"]]}`). This is because inline literals create a new reference on every parent render.
- To prevent this, the parent component must stabilize the arrays using stable global constants (e.g., `FEED_INVALIDATE_KEYS`) or dynamic `useMemo` hooks dependent on route parameters.
- Additionally, checking support for modern Web APIs (e.g., `navigator.share`) by casting to `any` (e.g., `(navigator as any).share`) violates `@typescript-eslint/no-explicit-any`. It is much cleaner and fully type-safe to use direct property check with a narrow type cast: `(navigator as Navigator & { share: (data: ShareData) => Promise<void> })`.

**Action:**
- Always enforce memoization on list components by stabilizing array props in parent routes via global constants or `useMemo`.
- Avoid `as any` when casting Web APIs; use narrow intersection types instead.
