import antiSlop from "@zap-studio/oxlint/anti-slop";
import base from "@zap-studio/oxlint/base";
import jsxRuntimeAutomatic from "@zap-studio/oxlint/jsx-runtime-automatic";
import react from "@zap-studio/oxlint/react";
import reactDoctor from "@zap-studio/oxlint/react-doctor";
import regexp from "@zap-studio/oxlint/regexp";
import {
  testingLibraryJsPlugins,
  testingLibraryRulesFinal,
} from "@zap-studio/oxlint/testing-library";
import vitest from "@zap-studio/oxlint/vitest";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [base, antiSlop, regexp, react, reactDoctor, jsxRuntimeAutomatic, vitest],
  ignorePatterns: ["packages/oxlint/src/anti-slop-plugin/**", "**/*.astro"],
  rules: {
    "anti-slop/no-runtime-typeof": "off",
    "anti-slop/no-unknown-parameters": "off",
    "anti-slop/no-unknown-returns": "off",
    "anti-slop/no-unsafe-dictionary-type": "off",
  },
  overrides: [
    {
      files: ["packages/react-hooks/**"],
      rules: {
        "react-doctor/react-compiler-no-manual-memoization": "off",
      },
    },
    {
      files: ["packages/react-hooks/**/*.browser.test.ts"],
      jsPlugins: testingLibraryJsPlugins,
      rules: {
        ...testingLibraryRulesFinal,
        "react/globals": "off",
        "react/refs": "off",
        "react/immutability": "off",
      },
    },
  ],
});
