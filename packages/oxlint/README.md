# @zap-studio/oxlint

Zap Studio's [oxlint](https://oxc.rs/docs/guide/usage/linter.html) preset — exclusive, single-owner rule sets built from vetted ESLint plugins, plus an opt-in `anti-slop` plugin.

Full documentation: [docs/oxlint](https://github.com/zap-studio/monorepo/tree/main/docs/oxlint)

`oxlint`'s zero-config only covers its own bundled rules. This package picks up from there: one preset per plugin or framework integration, each owning a disjoint slice of rules. No preset pulls another one in — what you `extends` is exactly what you get, nothing implied.

## Installation

```bash
npm install --save-dev @zap-studio/oxlint oxlint tsrs
```

`oxlint` is the only required peer dependency. `base` turns on type-aware rules, which oxlint runs through `tsrs` (oxlint 1.92.0+ uses `tsrs-lint` automatically when `tsrs` is installed). The `anti-slop`, `regexp`, `playwright`, `cypress`, `solid` and `stylex` presets bundle their plugin, so they need nothing else. The other plugin presets need their ESLint plugin installed — for example `oxlint-plugin-react-doctor` for `react-doctor` and its framework leaves; those plugins depend on your own `typescript` or `tailwindcss`, or ship native binaries, so they can't be bundled. The full preset-to-plugin table is in [Getting Started](https://github.com/zap-studio/monorepo/blob/main/docs/oxlint/getting-started.md#installation).

## Compatibility

`oxlint` is a peer dependency, not a bundled one — check that your installed version satisfies `peerDependencies.oxlint` in this package's `package.json` before extending a preset. This matters more here than for most peer dependencies: presets built on jsPlugins (`stylex`, `playwright`, `tanstack-query`, ...) resolve a real installed npm package, so version drift there just resolves to whatever you have installed. Presets built on oxlint's _native_ plugins (`jsx-a11y`, `react`, `react-perf`, `typescript`, `unicorn`, `oxc`, `import`, `promise`, `eslint`) reference rules baked into the `oxlint` binary itself — if a referenced rule doesn't exist in your installed `oxlint`, config parsing hard-fails immediately with `Rule '<name>' not found in plugin '<plugin>'`, for the whole config, not just that rule.

Every release of this package is verified against the exact `oxlint` version its own `peerDependencies.oxlint` floor resolves to — `scripts/verify-presets.mjs` runs `oxlint --print-config` against every built preset before publish and fails the release if any preset doesn't parse. If you still hit the error above, your installed `oxlint` is older than this package's declared floor; upgrade `oxlint` to match.

## Usage

Every preset owns its own slice of rules and nothing else's — `react` doesn't bring accessibility rules, `nextjs` doesn't bring hooks rules, `tanstack-start` doesn't bring the TanStack Query plugin. List every preset your project actually needs in `extends`, importing each by name from the package root:

```ts
import {
  base,
  react,
  reactA11y,
  reactDoctor,
  jsxRuntimeAutomatic,
  nextjs,
} from "@zap-studio/oxlint";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [base, react, reactA11y, reactDoctor, jsxRuntimeAutomatic, nextjs],
});
```

This is more imports than a bundled "one big preset" would need — that's the tradeoff for never getting rules you didn't ask for. `base` is the one exception: it's the JS/TS correctness and security baseline every project wants regardless of framework, built only from oxlint's native plugins, so it stays a single preset instead of splitting into a handful of one-plugin imports.

Every preset is also reachable by its own subpath, if you'd rather import one preset per line instead of destructuring the root:

```ts
import base from "@zap-studio/oxlint/base";
import react from "@zap-studio/oxlint/react";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [base, react],
});
```

Both forms load only the plugins of the presets you extend: a preset only stores its plugin's path, and oxlint loads a plugin when a preset that uses it is in `extends`. A subpath import also skips evaluating the other preset modules.

`extends` merges `rules` key-by-key and unions `plugins`/`jsPlugins`, so anything you add to your own `rules` after `extends` overrides a preset — no need to fork it to change or disable a single rule:

```ts
export default defineConfig({
  extends: [base, react],
  rules: {
    "react/exhaustive-deps": "warn",
  },
});
```

## License

MIT. The `anti-slop` plugin (`@zap-studio/oxlint/anti-slop-plugin`, enabled by the `@zap-studio/oxlint/anti-slop` preset) ships under its own MIT license — see [`src/anti-slop-plugin/LICENSE`](./src/anti-slop-plugin/LICENSE).
