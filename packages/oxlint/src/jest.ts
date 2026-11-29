import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { testFiles } from "./_test-files.ts";

export const jestPlugins: NonNullable<OxlintConfig["plugins"]> = ["jest"];

export const jestRules: DummyRuleMap = {
  "jest/expect-expect": "error",
  "jest/no-commented-out-tests": "error",
  "jest/no-conditional-expect": "error",
  "jest/no-disabled-tests": "error",
  "jest/no-export": "error",
  "jest/no-focused-tests": "error",
  "jest/no-standalone-expect": "error",
  "jest/prefer-snapshot-hint": "error",
  "jest/require-to-throw-message": "error",
  "jest/valid-describe-callback": "error",
  "jest/valid-expect": "error",
  "jest/valid-expect-in-promise": "error",
  "jest/valid-title": "error",
  "jest/no-alias-methods": "error",
  "jest/no-confusing-set-timeout": "error",
  "jest/no-deprecated-functions": "error",
  "jest/no-done-callback": "error",
  "jest/no-duplicate-hooks": "error",
  "jest/no-identical-title": "error",
  "jest/no-interpolation-in-snapshots": "error",
  "jest/no-jasmine-globals": "error",
  "jest/no-mocks-import": "error",
  "jest/no-test-prefixes": "error",
  "jest/no-test-return-statement": "error",
  "jest/no-unneeded-async-expect-function": "error",
  "jest/no-untyped-mock-factory": "error",
  "jest/prefer-comparison-matcher": "error",
  "jest/prefer-equality-matcher": "error",
  "jest/prefer-expect-resolves": "error",
  "jest/prefer-hooks-in-order": "error",
  "jest/prefer-hooks-on-top": "error",
  "jest/prefer-jest-mocked": "error",
  "jest/prefer-mock-promise-shorthand": "error",
  "jest/prefer-to-be": "error",
  "jest/prefer-to-contain": "error",
  "jest/prefer-to-have-length": "error",
  "jest/prefer-todo": "error",
};

export const jestOverrides: NonNullable<OxlintConfig["overrides"]> = [
  {
    files: testFiles,
    plugins: jestPlugins,
    rules: jestRules,
  },
];

const jest: OxlintConfig = defineConfig({
  overrides: jestOverrides,
});

export default jest;
