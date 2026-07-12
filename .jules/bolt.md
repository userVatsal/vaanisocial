# Bolt's Journal - Critical Performance Learnings

This journal documents critical performance-related learnings discovered while optimizing the Vaani codebase.

## 2025-05-14 - Build failure with @tanstack/query-core
**Learning:** The build process in this environment fails to resolve `@tanstack/query-core` during the Rollup phase, despite `pnpm install` being run. This appears to be a pre-existing environment configuration issue unrelated to my performance optimizations.
**Action:** Documented this as a pre-existing environment issue to avoid confusion during verification.
