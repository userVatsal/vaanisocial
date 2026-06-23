## 2025-05-15 - [React.memo for Feed Components]
**Learning:** In a feed-heavy application like Vaani, components like `VaakCard` and `Avatar` are rendered frequently. Using `React.memo` with custom comparison functions is essential when props like `invalidateKeys` are passed as inline array literals, as they cause reference inequality on every render.
**Action:** Always wrap frequently rendered feed items in `memo` and ensure stable references or custom comparisons for object/array props.

## 2025-05-15 - [Build Dependencies]
**Learning:** The project may have missing peer dependencies like `@tanstack/query-core`, `@react-email/render`, and `entities` which can cause build failures.
**Action:** If build fails with "Rollup failed to resolve import", check for missing dependencies and install them if necessary (but avoid committing `package.json` changes unless instructed).
