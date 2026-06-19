# Bolt's Journal - Vaani Performance Optimizations

## 2025-05-22 - [Memoization Anti-patterns and Stale UI]
**Learning:** When memoizing complex components like `VaakCard` that display data from nested objects (author, sabha), a shallow comparison or a comparison that only checks identifiers (IDs/usernames) is insufficient. It can lead to stale UI if display names or other metadata change without the identifier changing. Furthermore, `memo` on children (`ActionButton`) is ineffective if the parent passes inline arrow functions.
**Action:** Always include display-critical fields (name, avatar_url) in custom `memo` comparison functions. Use `useCallback` for all event handlers passed to memoized children.

## 2025-05-22 - [Lockfile Noise]
**Learning:** Running `pnpm install` in an environment that primarily uses `package-lock.json` or `bun.lock` may generate a `pnpm-lock.yaml`. Committing this file adds significant noise to PRs.
**Action:** Be cautious when installing dependencies and ensure no unwanted lockfiles are added to the commit.
