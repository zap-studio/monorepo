---
name: zap-studio-oxlint
description: "Use when configuring linting with @zap-studio/oxlint: picking presets (base, react, react-a11y, react-doctor and its framework leaves, nextjs, tanstack, vitest, jest, vue, regexp, anti-slop, sonarjs, github, tsdoc, …), installing the right optional peer plugin, baseIgnorePatterns, tsrs for type-aware rules, overriding a rule, or understanding an anti-slop error. Also use when lint fails in a project that depends on @zap-studio/oxlint and you need to know which preset owns a rule."
---

# @zap-studio/oxlint

Zap Studio's oxlint presets. Each preset owns one plugin or framework's rules and never extends another, so a config lists every preset it needs. Every enabled rule is an error; no preset warns.

## Quick start

```ts
import { base, react, reactA11y, vitest } from "@zap-studio/oxlint";
import { baseIgnorePatterns } from "@zap-studio/oxlint/base";
// oxlint.config.ts
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [base, react, reactA11y, vitest],
  ignorePatterns: baseIgnorePatterns,
});
```

## What to install

- `oxlint` is required. `base` turns on type-aware rules, which need `tsrs` (oxlint 1.92+ uses `tsrs-lint` automatically).
- `anti-slop`, `regexp`, `playwright`, `cypress`, `solid` and `stylex` bundle their plugin. Presets built on oxlint's native plugins (`react`, `react-a11y`, `react-perf`, `vitest`, `jest`, `vue`, `node`, `jsdoc`, …) need nothing.
- Other presets need their plugin as a dev dependency, e.g. `oxlint-plugin-react-doctor` for `react-doctor` and its framework leaves. `getting-started.md` has the full table. A missing plugin shows up as `Failed to load JS plugin: <name>`.

## Pitfalls

- `ignorePatterns` from an extended config isn't applied by oxlint, so put `baseIgnorePatterns` in your own config.
- Override a rule in your own `rules` after `extends` rather than forking a preset. To keep a rule as a warning, set it to `"warn"` there.
- A preset's test-file `overrides` run after your own overrides. To change a rule a preset sets in an override (e.g. vitest), add a small config to `extends` after that preset.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: install table, extending and combining presets, overriding rules
- `references/presets.md`: every preset and what it owns
- `references/plugins.md`: where each rule comes from
- `references/anti-slop.md`: the anti-slop rules and their intent
