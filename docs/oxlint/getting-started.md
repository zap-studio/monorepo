# Getting Started

Install @zap-studio/oxlint, extend a preset, and override a single rule without forking it.

## Installation

```bash
# npm
npm install --save-dev @zap-studio/oxlint oxlint tsrs
# yarn
yarn add -D @zap-studio/oxlint oxlint tsrs
# pnpm
pnpm add -D @zap-studio/oxlint oxlint tsrs
# bun
bun add -D @zap-studio/oxlint oxlint tsrs
# deno
deno add -D npm:@zap-studio/oxlint npm:oxlint npm:tsrs
```

`oxlint` is the only required peer dependency. What else you need depends on the presets you extend, and nothing is downloaded or loaded for a preset you don't use:

- **Bundled plugins.** `anti-slop`, `regexp`, `playwright`, `cypress`, `solid` and `stylex` ship their ESLint plugin inside this package. Install nothing extra; oxlint loads the plugin file only when the preset is in `extends`.
- **Optional peer plugins.** The rest need a plugin you install yourself, because those plugins depend on your project's own `typescript` or `tailwindcss`, or ship native binaries, and can't be bundled. Versions must satisfy this package's `peerDependencies`.

| Preset                                                                                                                                                                                                       | Also install                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `base`                                                                                                                                                                                                       | `tsrs` (powers `base`'s `typeAware`/`typeCheck` options)      |
| `react`, `react-a11y`, `react-perf`, `react-compiler`, `jsx-runtime-automatic`, `jsx-runtime-classic`, `node`, `jsdoc`, `vitest`, `jest`, `vue`                                                             | nothing — oxlint's native plugins                             |
| `anti-slop`, `regexp`, `playwright`, `cypress`, `solid`, `stylex`                                                                                                                                            | nothing — bundled                                             |
| `react-doctor` and its leaves (`nextjs`, `preact`, `react-native`, `react-router`, `tanstack-start`, `redux`, `zustand`, `jotai`, `valtio`, `mobx`, `motion`, `three`, `r3f`, `remotion`, `ink`, `styled-components`) | `oxlint-plugin-react-doctor`                                  |
| `tanstack-query`                                                                                                                                                                                             | `@tanstack/eslint-plugin-query`, `oxlint-plugin-react-doctor` |
| `tanstack-router`                                                                                                                                                                                            | `@tanstack/eslint-plugin-router`                              |
| `tailwindcss`                                                                                                                                                                                                | `eslint-plugin-tailwindcss`                                   |
| `testing-library`                                                                                                                                                                                            | `eslint-plugin-testing-library`                               |
| `jest-dom`                                                                                                                                                                                                   | `eslint-plugin-jest-dom`                                      |
| `storybook`                                                                                                                                                                                                  | `eslint-plugin-storybook`                                     |
| `sonarjs`                                                                                                                                                                                                    | `eslint-plugin-sonarjs`                                       |
| `github`                                                                                                                                                                                                     | `eslint-plugin-github`                                        |
| `tsdoc`                                                                                                                                                                                                      | `eslint-plugin-jsdoc`, `eslint-plugin-tsdoc`                  |

Importing a preset whose plugin isn't installed is safe, including through the package root. If you then extend it, oxlint stops with `Failed to load JS plugin: <name>` until you install that plugin.

`base` turns on oxlint's type-aware rules and type checking. oxlint 1.92.0 and later uses `tsrs-lint` from the `tsrs` package as its type-aware backend whenever `tsrs` is installed, so `oxlint-tsgolint` isn't needed.

## Extend a Preset

Start with `base` — the only preset every project wants regardless of framework. It uses oxlint's native plugins only. Import it by name from the package root:

```ts
import { defineConfig } from "oxlint";
import { base } from "@zap-studio/oxlint";
import { baseIgnorePatterns } from "@zap-studio/oxlint/base";

export default defineConfig({
  extends: [base],
  ignorePatterns: baseIgnorePatterns,
});
```

`ignorePatterns` skips build output, generated code, coverage and lock files. oxlint doesn't apply `ignorePatterns` from an extended config, so it goes in your own.

## Combine Presets

Every other preset owns one plugin or one framework integration's slice of rules, and none of them imply another — `extends` accepts an array, and you list every preset your project needs. A React project on Next.js adds `react` (hooks), `react-a11y` (accessibility), `react-doctor` (the rest of React-Doctor's framework-agnostic rules), a JSX runtime preset, and `nextjs`:

```ts
import { defineConfig } from "oxlint";
import {
  base,
  react,
  reactA11y,
  reactDoctor,
  jsxRuntimeAutomatic,
  nextjs,
} from "@zap-studio/oxlint";

export default defineConfig({
  extends: [base, react, reactA11y, reactDoctor, jsxRuntimeAutomatic, nextjs],
});
```

This is more imports than one bundled preset would need — that's the tradeoff for never inheriting rules you didn't ask for. See [Presets](presets.md) for the full list and what each one owns.

Every preset is also reachable by its own subpath, e.g. `@zap-studio/oxlint/react`, if you'd rather import one preset per line instead of destructuring the root — both forms export the same value:

```ts
import { defineConfig } from "oxlint";
import react from "@zap-studio/oxlint/react";

export default defineConfig({
  extends: [react],
});
```

## Override a Rule

`extends` merges `rules` key-by-key and unions `plugins`/`jsPlugins`. Anything you set in your own `rules` after `extends` overrides the preset, so disabling or retuning a single rule doesn't require forking it:

```ts
import { defineConfig } from "oxlint";
import { react } from "@zap-studio/oxlint";

export default defineConfig({
  extends: [react],
  rules: {
    "react/exhaustive-deps": "off",
  },
});
```

> [!NOTE]
> Rule names from wrapped plugins are prefixed with the plugin's name (`regexp/...`, `react-doctor/...`), matching how they're registered as `jsPlugins`.

## Cherry-Pick Pieces

Every preset is already just `plugins`/`jsPlugins`/`rules` under the hood — each also exports those pieces by name, so you can merge them by hand instead of taking the default export, useful for overriding one rule out of a large preset like `react-doctor`:

```ts
import { defineConfig } from "oxlint";
import { basePlugins, baseRules } from "@zap-studio/oxlint/base";
import { reactDoctorJsPlugins, reactDoctorRulesFinal } from "@zap-studio/oxlint/react-doctor";

export default defineConfig({
  plugins: basePlugins,
  jsPlugins: reactDoctorJsPlugins,
  rules: { ...baseRules, ...reactDoctorRulesFinal, "react-doctor/no-barrel-import": "off" },
});
```
