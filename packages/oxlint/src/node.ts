import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

export const nodePlugins: NonNullable<OxlintConfig["plugins"]> = ["node"];

export const nodeRules: DummyRuleMap = {
  "node/no-exports-assign": "error",
  "node/handle-callback-err": "error",
  "node/no-new-require": "error",
  "node/no-path-concat": "error",
};

const node: OxlintConfig = defineConfig({
  plugins: nodePlugins,
  rules: nodeRules,
});

export default node;
