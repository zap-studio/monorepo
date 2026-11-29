import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { prefixed } from "./_prefixed.ts";
import { bundledPlugin } from "./_resolve.ts";
import { cypressRules } from "./_rules-cypress.ts";

export const cypressJsPlugins: ExternalPluginEntry[] = [
  { name: "cypress", specifier: bundledPlugin("cypress") },
];

export const cypressRulesFinal: DummyRuleMap = prefixed("cypress", cypressRules);

const cypress: OxlintConfig = defineConfig({
  jsPlugins: cypressJsPlugins,
  rules: cypressRulesFinal,
});

export default cypress;
