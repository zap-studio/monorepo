import antiSlop from "@zap-studio/oxlint/anti-slop";
import base, { baseIgnorePatterns } from "@zap-studio/oxlint/base";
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
  ignorePatterns: [...baseIgnorePatterns, "packages/oxlint/src/anti-slop-plugin/**", "**/*.astro"],
  rules: {
    "anti-slop/no-runtime-typeof": "off",
    "anti-slop/no-unknown-parameters": "off",
    "anti-slop/no-unknown-returns": "off",
    "anti-slop/no-unsafe-dictionary-type": "off",
    "typescript/no-unsafe-type-assertion": "off",
  },
  overrides: [
    {
      files: ["packages/monads/src/index.ts"],
      rules: { "eslint/no-redeclare": "off" },
    },
    {
      files: ["packages/monads/src/result-async.ts"],
      rules: { "promise/prefer-catch": "off" },
    },
    {
      files: [
        "packages/react-hooks/src/dom/use-event-listener.ts",
        "packages/react-hooks/src/sensors/_generic-sensor-api.ts",
        "packages/retry/src/base-policy.ts",
      ],
      rules: { "typescript/no-unnecessary-type-parameters": "off" },
    },
    {
      files: [
        "packages/react-hooks/src/media/_user-media.ts",
        "packages/react-hooks/tests/_react.ts",
      ],
      rules: { "typescript/no-invalid-void-type": "off" },
    },
    {
      files: ["packages/react-hooks/src/media/use-speech-recognition.ts"],
      rules: { "unicorn/prefer-spread": "off" },
    },
    {
      files: [
        "packages/fetch/src/index.browser.test.ts",
        "packages/react-hooks/src/network/use-web-transport.ts",
        "packages/retry/src/base-policy.ts",
        "packages/webhooks/src/router.ts",
      ],
      rules: { "eslint/no-await-in-loop": "off", "react-doctor/async-await-in-loop": "off" },
    },
    {
      files: ["packages/react-hooks/src/dom/use-popover.browser.test.ts"],
      rules: { "typescript/no-extraneous-class": "off" },
    },
    {
      files: ["packages/store/src/derive.browser.test.ts"],
      rules: { "eslint/prefer-const": "off" },
    },
    {
      files: ["packages/react-hooks/src/sensors/_web-nfc-api.ts"],
      rules: { "typescript/method-signature-style": "off" },
    },
    {
      files: ["packages/fetch/**/*.test.ts"],
      rules: { "unicorn/prefer-response-static-json": "off" },
    },
    {
      files: ["packages/react-hooks/src/**"],
      rules: { "unicorn/prefer-add-event-listener": "off" },
    },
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
