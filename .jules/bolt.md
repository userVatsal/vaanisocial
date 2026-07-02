# Bolt's Performance Journal

## 2025-05-15 - Feed Optimization via Component Memoization
**Learning:** The core `VaakCard` component and its children (Avatar, ActionButton) were missing memoization, causing full list re-renders on every interaction (like, repost). In TanStack Start apps with heavy feeds, this leads to noticeable main-thread lag during optimistic updates or query invalidations.
**Action:** Implement `React.memo` with custom structural comparison for components accepting complex objects or arrays as props to ensure stability across feed updates.

## 2025-05-15 - Custom Memo Comparison for Arrays
**Learning:** Structural equality for array props (like `invalidateKeys`) is critical. In many cases, parent components pass array literals (e.g., `invalidateKeys={[["feed"]]}`) which have a new reference on every render, defeating `React.memo` if using the default shallow comparison.
**Action:** Always implement a custom comparison function for components that receive array or object literals to perform deep or identifier-based checks.
