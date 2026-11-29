import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { testFiles } from "./_test-files.ts";

export const vitestPlugins: NonNullable<OxlintConfig["plugins"]> = ["vitest"];

export const vitestRules: DummyRuleMap = {
  "vitest/expect-expect": "error",
  "vitest/hoisted-apis-on-top": "error",
  "vitest/no-commented-out-tests": "error",
  "vitest/no-conditional-expect": "error",
  "vitest/no-conditional-tests": "error",
  "vitest/no-disabled-tests": "error",
  "vitest/no-focused-tests": "error",
  "vitest/no-standalone-expect": "error",
  "vitest/prefer-snapshot-hint": "error",
  "vitest/require-awaited-expect-poll": "error",
  "vitest/require-local-test-context-for-concurrent-snapshots": "error",
  "vitest/require-mock-type-parameters": "error",
  "vitest/require-to-throw-message": "error",
  "vitest/valid-describe-callback": "error",
  "vitest/valid-expect": "error",
  "vitest/valid-expect-in-promise": "error",
  "vitest/valid-title": "error",
  "vitest/warn-todo": "error",
};

export const vitestOverrides: NonNullable<OxlintConfig["overrides"]> = [
  {
    files: testFiles,
    plugins: vitestPlugins,
    rules: vitestRules,
  },
];

const vitest: OxlintConfig = defineConfig({
  overrides: vitestOverrides,
});

export default vitest;
