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
  "vitest/consistent-vitest-vi": "error",
  "vitest/no-alias-methods": "error",
  "vitest/no-duplicate-hooks": "error",
  "vitest/no-identical-title": "error",
  "vitest/no-import-node-test": "error",
  "vitest/no-interpolation-in-snapshots": "error",
  "vitest/no-mocks-import": "error",
  "vitest/no-test-prefixes": "error",
  "vitest/no-test-return-statement": "error",
  "vitest/no-unneeded-async-expect-function": "error",
  "vitest/prefer-comparison-matcher": "error",
  "vitest/prefer-equality-matcher": "error",
  "vitest/prefer-expect-resolves": "error",
  "vitest/prefer-hooks-in-order": "error",
  "vitest/prefer-hooks-on-top": "error",
  "vitest/prefer-mock-promise-shorthand": "error",
  "vitest/prefer-to-be": "error",
  "vitest/prefer-to-contain": "error",
  "vitest/prefer-to-have-length": "error",
  "vitest/prefer-todo": "error",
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
