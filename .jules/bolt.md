# Bolt's Journal

## 2025-05-14 - Identify unnecessary re-renders in feed components
**Learning:** The `VaakCard` component and its children (`ActionButton`, `Avatar`) re-render frequently during feed updates or when users interact with one card (e.g., liking a post), because the parent feed component re-renders and passes new object/array references (`vaak`, `invalidateKeys`). Even though the data might be the same for most cards, they all re-render.
**Action:** Implement `React.memo` with custom comparison functions for `VaakCard`, and use `useCallback` for event handlers to maintain stable references. Wrap `Avatar` and `ActionButton` in `React.memo` as well.
