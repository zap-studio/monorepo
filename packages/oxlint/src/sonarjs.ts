import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { prefixed } from "./_prefixed.ts";
import { resolvePlugin } from "./_resolve.ts";
import { sonarjsRules } from "./_rules-sonarjs.ts";

export const sonarjsJsPlugins: ExternalPluginEntry[] = [
  { name: "sonarjs", specifier: resolvePlugin("eslint-plugin-sonarjs") },
];

export const sonarjsRulesFinal: DummyRuleMap = prefixed("sonarjs", sonarjsRules);

const sonarjs: OxlintConfig = defineConfig({
  jsPlugins: sonarjsJsPlugins,
  rules: sonarjsRulesFinal,
});

export default sonarjs;
