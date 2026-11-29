import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { ignorePatterns } from "./_ignore-patterns.ts";
import { baseExtraRules } from "./_rules-base.ts";
import { testFiles } from "./_test-files.ts";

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
  ...baseExtraRules,
};

export const baseIgnorePatterns: string[] = ignorePatterns;

export const baseOverrides: NonNullable<OxlintConfig["overrides"]> = [
  {
    files: testFiles,
    rules: {
      "eslint/no-empty-function": "off",
      "eslint/no-promise-executor-return": "off",
      "eslint/no-throw-literal": "off",
      "promise/param-names": "off",
      "typescript/no-explicit-any": "off",
      "typescript/no-unsafe-argument": "off",
      "typescript/no-unsafe-assignment": "off",
      "typescript/no-unsafe-call": "off",
      "typescript/no-unsafe-member-access": "off",
      "typescript/no-unsafe-return": "off",
      "typescript/no-unnecessary-type-parameters": "off",
      "typescript/no-unsafe-type-assertion": "off",
      "typescript/only-throw-error": "off",
      "typescript/promise-function-async": "off",
      "typescript/strict-void-return": "off",
      "typescript/unbound-method": "off",
      "unicorn/consistent-function-scoping": "off",
      "unicorn/prefer-add-event-listener": "off",
    },
  },
];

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
  overrides: baseOverrides,
  rules: baseRules,
  options: baseOptions,
});

export default base;
