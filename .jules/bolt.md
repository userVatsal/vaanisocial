# Bolt's Journal - Critical Learnings Only

## 2026-03-05 - React.memo Optimization of Feed Items
**Learning:** In feed-heavy applications, re-rendering lists of complex items (like `VaakCard`) can introduce major UI lag. Simply wrapping components in `React.memo` is often defeated by parent components passing array references inline (such as `invalidateKeys=[["feed"]]`) because standard shallow comparison considers `[["feed"]] !== [["feed"]]`.
**Action:** Extract inline arrays as stable, module-level constants in parent routes, and implement custom deep/structural comparison function inside the child `React.memo` to compare array values deeply, avoiding redundant re-renders on the main feed list.
