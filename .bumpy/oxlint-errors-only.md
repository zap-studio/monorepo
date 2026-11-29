---
"@zap-studio/oxlint": major
---

Every rule is now an error; no preset sets `warn` anymore. The rules that were warnings (602 entries, such as `react-perf/*`, `react/react-in-jsx-scope` in `jsx-runtime-classic`, `testing-library/no-debugging-utils` and many `react-doctor` rules) are now errors, and the `Severity` type only allows `"error"` or `"off"`. `base` also sets oxlint's `correctness` category to `error` (oxlint defaults it to `warn`), which applies to every plugin a project enables. To keep a rule as a warning, set it to `"warn"` in your own `rules` after `extends`.
