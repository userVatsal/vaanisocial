## 2026-06-04 - [Feed Optimization, Structural Comparators and TypeScript Casts]

**Learning:**
1. In feed-heavy pages, standard `React.memo` will fail to prevent re-renders when parent components pass array literals (like `invalidateKeys={[["feed"]]}`) inline. This causes reference mismatches on every parent render. To resolve this, a custom memo comparator must perform deep structural comparisons on dynamic array props and default undefined references to a stable fallback literal.
2. In this workspace's TypeScript configuration, `navigator.clipboard` is typed as `never`. Casting `navigator as any` violates strict linting rules (`@typescript-eslint/no-explicit-any`). A clean workaround is casting `navigator as unknown` first, then as a custom type containing optional `share` and `clipboard` interfaces.

**Action:**
Always implement structural custom comparators for list/feed item components that accept invalidation arrays, and avoid explicit `any` casting for `navigator` properties by using double-casting (`as unknown as ...`).
