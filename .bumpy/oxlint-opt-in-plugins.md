---
"@zap-studio/oxlint": major
---

`base` now only uses oxlint's native plugins plus the bundled `anti-slop` plugin.

- `eslint-plugin-regexp`, `eslint-plugin-sonarjs` and `eslint-plugin-github` move out of `base` into their own opt-in presets: `@zap-studio/oxlint/regexp`, `@zap-studio/oxlint/sonarjs` and `@zap-studio/oxlint/github` (also exported as `regexp`, `sonarjs` and `github` from the package root). Add them to `extends` to keep their rules.
- `react-a11y` no longer includes the 4 `github/a11y-*` rules; they're in the `github` preset. The `reactA11yJsPlugins` export is removed.
- `@e18e/eslint-plugin` is removed.
- `sonarjs/no-empty-test-file` is off: `eslint-plugin-sonarjs` 4.2.3 reports it on every file.
