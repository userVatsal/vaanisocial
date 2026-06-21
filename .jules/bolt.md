## 2025-05-22 - [Structural equality in memoization]
**Learning:** In performance-critical feeds, components like `VaakCard` often receive array literals as props (e.g., `invalidateKeys={[['feed']]}`). Standard `React.memo` uses referential equality, which fails when parent components pass these inline literals, causing unnecessary re-renders.
**Action:** Always use a custom comparison function with `React.memo` for components receiving configuration arrays or nested objects to ensure structural equality and prevent re-render cascades.
