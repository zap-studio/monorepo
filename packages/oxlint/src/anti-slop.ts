import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { antiSlopSpecifier } from "./_resolve.ts";

export const antiSlopJsPlugins: ExternalPluginEntry[] = [
  { name: "anti-slop", specifier: antiSlopSpecifier },
];

export const antiSlopRules: DummyRuleMap = {
  "anti-slop/no-chained-type-assertions": "error",
  "anti-slop/no-conditional-empty-object-spread": "error",
  "anti-slop/no-known-value-widening": "error",
  "anti-slop/no-module-mocking": "error",
  "anti-slop/no-object-parameters": "error",
  "anti-slop/no-reflect-apply": "error",
  "anti-slop/no-reflect-get": "error",
  "anti-slop/no-shape-in-symbol-names": "error",
  "anti-slop/no-unknown-type-aliases": "error",
  "anti-slop/no-widen-then-assert": "error",
  "anti-slop/require-safety-comment-for-type-assertion": "error",
};

const antiSlop: OxlintConfig = defineConfig({
  jsPlugins: antiSlopJsPlugins,
  rules: antiSlopRules,
});

export default antiSlop;
