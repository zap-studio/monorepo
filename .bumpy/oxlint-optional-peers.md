---
"@zap-studio/oxlint": major
---

Install and load only what you use.

- No more plugin dependencies. `eslint-plugin-regexp`, `eslint-plugin-playwright`, `eslint-plugin-cypress`, `eslint-plugin-solid`, `@stylexjs/eslint-plugin` and `@oxlint/plugins` are bundled into the package, so their presets need nothing installed. The other ESLint plugins (`oxlint-plugin-react-doctor`, `eslint-plugin-sonarjs`, `eslint-plugin-github`, and the TanStack, Storybook, Tailwind CSS, Testing Library and jest-dom plugins) are now optional peer dependencies: install the plugin for each of those presets you extend; the table is in the docs' Getting Started page. Importing a preset whose plugin isn't installed still works, including from the package root; oxlint only reports the missing plugin if you extend that preset. Licenses of bundled code are in `dist/THIRD-PARTY-LICENSES.md`.
- `oxlint-tsgolint` is no longer a peer dependency. `base`'s type-aware rules now run through `tsrs` (optional peer): oxlint 1.92.0+ uses its `tsrs-lint` binary automatically when `tsrs` is installed. Replace `oxlint-tsgolint` with `tsrs` in your dev dependencies.
- `anti-slop` is now opt-in. `base` no longer enables it, and `baseJsPlugins` is removed. Add the new `@zap-studio/oxlint/anti-slop` preset (also exported as `antiSlop` from the package root) to keep its rules. The plugin itself moved from `@zap-studio/oxlint/anti-slop` to `@zap-studio/oxlint/anti-slop-plugin`.
