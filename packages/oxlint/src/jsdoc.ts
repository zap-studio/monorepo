import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

export const jsdocPlugins: NonNullable<OxlintConfig["plugins"]> = ["jsdoc"];

export const jsdocRules: DummyRuleMap = {
  "jsdoc/check-access": "error",
  "jsdoc/empty-tags": "error",
  "jsdoc/no-blank-blocks": "error",
  "jsdoc/require-param-description": "error",
  "jsdoc/require-param-name": "error",
  "jsdoc/require-returns-description": "error",
  "jsdoc/require-throws-description": "error",
  "jsdoc/require-throws-type": "error",
  "jsdoc/require-yields-description": "error",
  "jsdoc/require-yields-type": "error",
};

const jsdoc: OxlintConfig = defineConfig({
  plugins: jsdocPlugins,
  rules: jsdocRules,
});

export default jsdoc;
