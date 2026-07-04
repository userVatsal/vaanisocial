## 2026-07-04 - Consolidate session management and memoize feed components

**Learning:** Consolidated authentication listeners at the root of the application significantly reduces overhead in feed-heavy views where dozens of components might otherwise independently subscribe to auth changes. Additionally, `React.memo` with custom identifier-based comparison for nested objects (like author and community data) is crucial for preventing redundant re-renders of list items when parent state changes but item data remains stable.

**Action:** Always wrap application-wide state like Supabase sessions in a Provider and use `React.memo` with targeted field comparisons for complex data structures in lists.
