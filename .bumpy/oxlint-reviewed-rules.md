---
"@zap-studio/oxlint": major
---

Reviewed style, pedantic and restriction rules.

- `base` adds about 200 reviewed rules: modern syntax over legacy forms, dead code, bug-prone patterns, `import type`/`export type`, TypeScript hygiene and autofixable rewrites. Rules that are pure taste, need project-specific options, set arbitrary thresholds, or whose autofix is unsafe in TypeScript (`unicorn/no-useless-undefined`, `unicorn/no-typeof-undefined`, `prefer-arrow-callback`) are left out. Most new errors are autofixable with `oxlint --fix`.
- `eslint/no-empty-function` allows empty arrow functions (no-op callbacks).
- `react`, `vitest`, `jest`, `vue`, `node` and `jsdoc` add their reviewed rules.
