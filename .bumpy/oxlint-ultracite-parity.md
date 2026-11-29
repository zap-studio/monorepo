---
"@zap-studio/oxlint": major
---

More bug-catching rules and new presets.

- `base` now lists oxlint's `suspicious` and `perf` rules and its type-aware `pedantic` rules (`no-misused-promises`, `no-unsafe-*`, `switch-exhaustiveness-check`, `strict-boolean-expressions`, …) on top of the `correctness` category. `typescript/return-await` is set to `always` and `typescript/no-confusing-void-expression` has no exceptions. In test files (`*.test.*`, `*.spec.*`, and files under `__tests__/`, `test/` or `tests/`), `base` turns off the rules test doubles break on purpose, and `anti-slop` turns off its I/O-boundary rules. Expect new errors in existing code.
- `base` exports `baseIgnorePatterns` (build output, generated code, coverage, lock files). oxlint doesn't apply `ignorePatterns` from an extended config, so add `ignorePatterns: baseIgnorePatterns` to your own.
- `react` adds its `suspicious` and `perf` rules; `nextjs` adds oxlint's native `nextjs` plugin (21 rules); `node` adds `no-exports-assign`; `vitest` now lists its correctness rules and applies only to test files.
- New presets: `jest` and `vue` (oxlint's native plugins), and the opt-in `tsdoc`, whose plugins (`eslint-plugin-jsdoc`, `eslint-plugin-tsdoc`) are optional peer dependencies.
