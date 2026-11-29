import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { prefixed } from "./_prefixed.ts";
import { reactA11yRules } from "./_rules-react-a11y.ts";

export const reactA11yPlugins: NonNullable<OxlintConfig["plugins"]> = ["jsx-a11y"];

export const reactA11yRulesFinal: DummyRuleMap = prefixed("jsx-a11y", reactA11yRules);

const reactA11y: OxlintConfig = defineConfig({
  plugins: reactA11yPlugins,
  rules: reactA11yRulesFinal,
});

export default reactA11y;
