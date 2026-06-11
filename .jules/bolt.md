## 2026-06-11 - [Memoization Anti-patterns & PR Hygiene]
**Learning:** Using `JSON.stringify` in a custom comparison function for `React.memo` is a performance anti-pattern because stringification is computationally expensive, especially for complex objects like feed items. Additionally, running global formatting commands (like `npm run format`) in a large existing codebase leads to massive code churn that makes PRs impossible to review.
**Action:** Always implement explicit property-by-property comparisons in `memo` and only format the specific files being modified.
