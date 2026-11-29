import { defineConfig } from "oxfmt";

// The settings of the former @zap-studio/oxfmt preset, kept until the repo moves to ultracite/oxfmt.
export default defineConfig({
  ignorePatterns: ["**/CHANGELOG.md", "docs/**"],
  sortImports: {
    groups: [
      "type-import",
      ["value-builtin", "value-external"],
      "type-internal",
      "value-internal",
      ["type-parent", "type-sibling", "type-index"],
      ["value-parent", "value-sibling", "value-index"],
      "unknown",
    ],
    newlinesBetween: true,
  },
  sortPackageJson: { sortScripts: true },
});
