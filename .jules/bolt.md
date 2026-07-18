# Bolt's Journal

## 2026-06-04 - Stabilizing Feed Layouts with React.memo & Static invalidateKeys
**Learning:** React rendering pipelines for complex feed structures can trigger heavy cascades of re-renders if standard child components receive dynamic props (e.g., inline literal array references for query keys or function callbacks), even when the underlying data is identical. Deep structural comparison in `React.memo` custom comparators provides a huge performance win without changing the API contract.
**Action:** When memoizing list elements like `VaakCard` that handle query caches, hoist invalidate key arrays into stable module-level constants or write custom comparators to structurally compare array props alongside raw values. Wrap event handlers in stable `useCallback` references in child components.
