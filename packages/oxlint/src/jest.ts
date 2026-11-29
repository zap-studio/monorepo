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
