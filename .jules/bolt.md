# Bolt's Journal - Critical Learnings Only

This journal contains CRITICAL learnings only that help avoid performance-related mistakes or make better optimization decisions.

## 2026-05-18 - Stable Prop Invalidation and React.memo
**Learning:** Performance optimization for feed list renderings is critical in social media feeds. The `VaakCard` component often re-renders unnecessarily because parent components pass inline arrays for `invalidateKeys` (e.g., `[["feed"]]`). Wrapping components in standard `React.memo` is insufficient because reference checks fail on literal array declarations.
**Action:** Implement `React.memo` on feed components (like `VaakCard`) using a custom comparison function that handles both standard reference equality checks and deep/structural comparison of array/object props like `invalidateKeys`.
