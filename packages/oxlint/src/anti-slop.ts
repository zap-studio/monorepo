import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { antiSlopSpecifier } from "./_resolve.ts";
import { testFiles } from "./_test-files.ts";

export const antiSlopJsPlugins: ExternalPluginEntry[] = [
  { name: "anti-slop", specifier: antiSlopSpecifier },
];

export const antiSlopRules: DummyRuleMap = {
  "anti-slop/no-array-filter-map": "error",
  "anti-slop/no-chained-type-assertions": "error",
  "anti-slop/no-conditional-empty-object-spread": "error",
  "anti-slop/no-known-value-widening": "error",
  "anti-slop/no-module-mocking": "error",
  "anti-slop/no-object-parameters": "error",
  "anti-slop/no-reduce-accumulator-copy": "error",
  "anti-slop/no-reflect-apply": "error",
  "anti-slop/no-reflect-get": "error",
  "anti-slop/no-runtime-typeof": ["error", { allowInTypeGuards: true }],
  "anti-slop/no-shape-in-symbol-names": "error",
  "anti-slop/no-unknown-parameters": "error",
  "anti-slop/no-unknown-returns": "error",
  "anti-slop/no-unknown-type-aliases": "error",
  "anti-slop/no-unsafe-dictionary-type": "error",
  "anti-slop/no-widen-then-assert": "error",
  "anti-slop/require-safety-comment-for-type-assertion": "error",
  "typescript/consistent-indexed-object-style": "off",
  "unicorn/no-immediate-mutation": "off",
  "unicorn/prefer-reflect-apply": "off",
};

export const antiSlopOverrides: NonNullable<OxlintConfig["overrides"]> = [
  {
    files: testFiles,
    rules: {
      "anti-slop/no-runtime-typeof": "off",
      "anti-slop/no-unknown-parameters": "off",
      "anti-slop/no-unknown-returns": "off",
      "anti-slop/no-unsafe-dictionary-type": "off",
    },
  },
];

const antiSlop: OxlintConfig = defineConfig({
  jsPlugins: antiSlopJsPlugins,
  rules: antiSlopRules,
  overrides: antiSlopOverrides,
});

export default antiSlop;
