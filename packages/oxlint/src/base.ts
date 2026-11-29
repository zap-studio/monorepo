import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

export const basePlugins: NonNullable<OxlintConfig["plugins"]> = [
  "eslint",
  "typescript",
  "unicorn",
  "oxc",
  "import",
  "promise",
];

export const baseRules: DummyRuleMap = {
  "import/no-cycle": ["error", { maxDepth: 3 }],
  "eslint/func-style": ["error", "expression"],
  "typescript/no-non-null-assertion": "error",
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
  rules: baseRules,
  options: baseOptions,
});

export default base;
