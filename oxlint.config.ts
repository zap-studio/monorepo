import { defineConfig } from "oxlint";
import core from "ultracite/oxlint/core";
import react from "ultracite/oxlint/react";
import vitest from "ultracite/oxlint/vitest";

export default defineConfig({
  env: core.env,
  extends: [core, react, vitest],
  ignorePatterns: [
    ...(core.ignorePatterns ?? []),
    "**/*.astro",
    // Not migrated to the ultracite rules yet. Each follow-up PR removes its packages from this list.
    "packages/cache/**",
    "packages/env/**",
    "packages/fetch/**",
    "packages/logger/**",
    "packages/monads/**",
    "packages/permit/**",
    "packages/react-hooks/**",
    "packages/retry/**",
    "packages/store/**",
    "packages/store-react/**",
    "packages/validation/**",
    "packages/webhooks/**",
    "packages/webmcp/**",
    "packages/webmcp-react/**",
  ],
});
