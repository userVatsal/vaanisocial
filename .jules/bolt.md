
## 2025-05-15 - Optimize Feed performance with memoization
**Learning:** In a high-frequency feed component like VaakCard, inline array literals for props (like `invalidateKeys`) and non-memoized event handlers cause recursive re-renders of the entire card and its children (ActionButton, Avatar) on every parent update, even if the data hasn't changed.
**Action:** Use React.memo with custom structural comparators for cards, stabilize array props using constants, and wrap all event handlers in useCallback to maintain reference stability.
