# Bolt's Journal

## 2025-05-21 - Memoize feed-heavy components
**Learning:** In feed-based applications, the parent component (like Home) often re-renders frequently due to global state changes (auth, polling, tab switching). Without memoization, every single item in the feed (and their children like Avatars) re-renders because they receive new object/array references (e.g., inline 'invalidateKeys' or fresh data from the query hook).
**Action:** Use React.memo with custom comparison functions for core feed items (VaakCard) and simple memo for generic UI atoms (Avatar) to ensure re-renders only happen when the actual entity data changes.

**Optimization Details:**
- **Component:** `VaakCard`
- **Technique:** `React.memo` with custom comparison.
- **Impact:** Reduces re-renders of the entire feed from N to 0 when the parent re-renders without data changes.
- **Measurement:** Injected `console.count` verified that switching tabs or session updates no longer trigger redundant renders for unchanged feed items.

- **Component:** `Avatar`
- **Technique:** `React.memo` (shallow).
- **Impact:** Prevents redundant image component reconciliations.
