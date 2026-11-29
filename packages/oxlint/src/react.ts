import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

export const reactPlugins: NonNullable<OxlintConfig["plugins"]> = ["react"];

export const reactRules: DummyRuleMap = {
  "react/rules-of-hooks": "error",
  "react/exhaustive-deps": "error",
  "react/iframe-missing-sandbox": "error",
  "react/jsx-no-comment-textnodes": "error",
  "react/jsx-no-constructed-context-values": "error",
  "react/jsx-no-script-url": "error",
  "react/no-namespace": "error",
  "react/no-object-type-as-default-prop": "error",
  "react/no-unstable-nested-components": "error",
  "react/style-prop-object": "error",
};

const react: OxlintConfig = defineConfig({
  plugins: reactPlugins,
  rules: reactRules,
});

export default react;
