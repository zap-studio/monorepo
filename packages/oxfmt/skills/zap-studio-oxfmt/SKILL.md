---
name: zap-studio-oxfmt
description: "Use when setting up or changing code formatting with @zap-studio/oxfmt: the base and tailwind presets for oxfmt, import group ordering, package.json sorting, Tailwind class sorting, and overriding a preset option in oxfmt.config.ts. Also use when someone asks how to configure oxfmt in a project that depends on @zap-studio/oxfmt."
---

# @zap-studio/oxfmt

Zap Studio's presets for the oxfmt formatter: sorted imports, sorted `package.json`, and optional Tailwind CSS class sorting.

## Quick start

```ts
import zapStudio from "@zap-studio/oxfmt/base"; // or "@zap-studio/oxfmt/tailwind"
// oxfmt.config.ts
import { defineConfig } from "oxfmt";

export default defineConfig(zapStudio);
```

## How it works

- `oxfmt` is a peer dependency; install the version you want to run.
- `tailwind` is `base` plus `sortTailwindcss: true`.
- oxfmt has no `extends`: a preset is a plain object, so override options with a spread, e.g. `defineConfig({ ...zapStudio, printWidth: 120 })`.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: install, base and tailwind configs, overriding options
- `references/presets.md`: the exact import group order and package.json sorting
