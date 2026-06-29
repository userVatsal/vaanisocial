# Bolt's Journal - Performance Optimization Learnings

This journal documents critical performance learnings for the Vaani codebase.

## 2025-05-14 - Initialization
**Learning:** Performance optimizations should be measurable and focused on high-impact components like those in the feed.
**Action:** Starting with memoization of `VaakCard`, `Avatar`, and `ActionButton` to reduce redundant re-renders in the main feed.
