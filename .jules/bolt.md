## 2026-07-05 - Feed Rendering Optimization with Memoization

**Learning:** Implementing `React.memo` for feed components requires careful handling of prop stability and comprehensive comparison logic. In this codebase, `VaakCard` receives an `invalidateKeys` array which is often passed as an inline literal, causing reference-based re-renders even when the content is identical. Stabilizing these keys with `useMemo` in parent components and using structural equality in `memo`'s custom comparator is critical for performance. Additionally, a comprehensive check of all nested object properties (author, sabha, etc.) in the custom comparator is necessary to prevent stale UI states.

**Action:** Always verify that all props contributing to the render output are included in custom `memo` comparators. Ensure that array/object props passed from parents are either memoized at the source or compared structurally.
