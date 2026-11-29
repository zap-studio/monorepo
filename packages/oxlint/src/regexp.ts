import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { prefixed } from "./_prefixed.ts";
import { resolvePlugin } from "./_resolve.ts";
import { regexpRules } from "./_rules-regexp.ts";

export const regexpJsPlugins: ExternalPluginEntry[] = [
  { name: "regexp", specifier: resolvePlugin("eslint-plugin-regexp") },
];

export const regexpRulesFinal: DummyRuleMap = prefixed("regexp", regexpRules);

const regexp: OxlintConfig = defineConfig({
  jsPlugins: regexpJsPlugins,
  rules: regexpRulesFinal,
});

export default regexp;
