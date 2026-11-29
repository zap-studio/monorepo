import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { antiSlopSpecifier } from "./_resolve.ts";

export const basePlugins: NonNullable<OxlintConfig["plugins"]> = [
  "eslint",
  "typescript",
  "unicorn",
  "oxc",
  "import",
  "promise",
];

export const baseJsPlugins: ExternalPluginEntry[] = [
  { name: "anti-slop", specifier: antiSlopSpecifier },
];

export const baseRules: DummyRuleMap = {
  "import/no-cycle": ["error", { maxDepth: 3 }],
  "eslint/func-style": ["error", "expression"],
  "typescript/no-non-null-assertion": "error",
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

export const baseOptions: NonNullable<OxlintConfig["options"]> = {
  typeAware: true,
  typeCheck: true,
};

export const baseCategories: NonNullable<OxlintConfig["categories"]> = {
  correctness: "error",
};

const base: OxlintConfig = defineConfig({
  plugins: basePlugins,
  categories: baseCategories,
  jsPlugins: baseJsPlugins,
  rules: baseRules,
  options: baseOptions,
});

export default base;
