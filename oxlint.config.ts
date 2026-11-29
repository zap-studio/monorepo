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

const pendingVitestAdoption = defineConfig({
  overrides: [
    {
      files: [
        "packages/cache/src/cache.browser.test.ts",
        "packages/react-hooks/src/lifecycle/use-interval.browser.test.ts",
        "packages/react-hooks/src/lifecycle/use-mount.browser.test.ts",
        "packages/react-hooks/src/lifecycle/use-timeout.browser.test.ts",
        "packages/react-hooks/src/lifecycle/use-unmount.browser.test.ts",
        "packages/react-hooks/src/lifecycle/use-update-effect.browser.test.ts",
        "packages/react-hooks/src/lifecycle/use-web-lock.browser.test.ts",
        "packages/react-hooks/src/network/use-web-transport.browser.test.ts",
        "packages/react-hooks/src/sensors/use-battery.browser.test.ts",
        "packages/react-hooks/src/sensors/use-experimental-idle-detector.browser.test.ts",
        "packages/react-hooks/src/sensors/use-experimental-window-management.browser.test.ts",
        "packages/react-hooks/src/sensors/use-fonts-ready.browser.test.ts",
        "packages/react-hooks/src/sensors/use-page-leave.browser.test.ts",
        "packages/react-hooks/src/sensors/use-permission.browser.test.ts",
        "packages/react-hooks/src/sensors/use-storage-estimate.browser.test.ts",
        "packages/react-hooks/src/state/use-broadcast-channel.browser.test.ts",
        "packages/react-hooks/src/state/use-cookie.browser.test.ts",
        "packages/react-hooks/src/state/use-debounce.browser.test.ts",
        "packages/react-hooks/src/state/use-indexed-db.browser.test.ts",
        "packages/react-hooks/src/state/use-local-storage.browser.test.ts",
        "packages/react-hooks/src/state/use-throttle.browser.test.ts",
        "packages/store-react/src/use-store.browser.test.ts",
        "packages/store/src/derive.browser.test.ts",
        "packages/store/src/store.browser.test.ts",
        "packages/store/src/store.node.test.ts",
        "packages/webmcp/src/register.browser.test.ts",
        "packages/webmcp/src/register.node.test.ts",
        "packages/webmcp/src/registry.node.test.ts",
      ],
      rules: { "typescript/no-confusing-void-expression": "off" },
    },
    {
      files: ["**/*.test.ts"],
      plugins: ["vitest"],
      rules: {
        "vitest/no-alias-methods": "off",
        "vitest/no-unneeded-async-expect-function": "off",
        "vitest/prefer-expect-resolves": "off",
      },
    },
  ],
});

export default defineConfig({
  extends: [
    base,
    antiSlop,
    regexp,
    react,
    reactDoctor,
    jsxRuntimeAutomatic,
    vitest,
    pendingVitestAdoption,
  ],
  ignorePatterns: [...baseIgnorePatterns, "packages/oxlint/src/anti-slop-plugin/**", "**/*.astro"],
  rules: {
    "anti-slop/no-runtime-typeof": "off",
    "anti-slop/no-unknown-parameters": "off",
    "anti-slop/no-unknown-returns": "off",
    "anti-slop/no-unsafe-dictionary-type": "off",
    "typescript/no-unsafe-type-assertion": "off",
    "eslint/accessor-pairs": "off",
    "eslint/arrow-body-style": "off",
    "eslint/curly": "off",
    "eslint/no-await-in-loop": "off",
    "eslint/no-redeclare": "off",
    "eslint/no-shadow": "off",
    "eslint/no-void": "off",
    "eslint/object-shorthand": "off",
    "eslint/prefer-const": "off",
    "eslint/prefer-promise-reject-errors": "off",
    "promise/prefer-catch": "off",
    "typescript/dot-notation": "off",
    "typescript/method-signature-style": "off",
    "typescript/no-deprecated": "off",
    "typescript/no-dynamic-delete": "off",
    "typescript/no-extraneous-class": "off",
    "typescript/no-inferrable-types": "off",
    "typescript/no-invalid-void-type": "off",
    "typescript/no-unnecessary-type-arguments": "off",
    "typescript/no-unnecessary-type-conversion": "off",
    "typescript/no-unnecessary-type-parameters": "off",
    "typescript/no-unsafe-argument": "off",
    "typescript/no-unsafe-assignment": "off",
    "typescript/no-unsafe-return": "off",
    "typescript/parameter-properties": "off",
    "typescript/prefer-for-of": "off",
    "typescript/prefer-function-type": "off",
    "typescript/prefer-nullish-coalescing": "off",
    "typescript/prefer-promise-reject-errors": "off",
    "typescript/prefer-readonly": "off",
    "typescript/promise-function-async": "off",
    "typescript/return-await": "off",
    "typescript/strict-boolean-expressions": "off",
    "unicorn/consistent-function-scoping": "off",
    "unicorn/escape-case": "off",
    "unicorn/no-array-sort": "off",
    "unicorn/prefer-dom-node-dataset": "off",
    "unicorn/prefer-import-meta-properties": "off",
    "unicorn/text-encoding-identifier-case": "off",
  },
  overrides: [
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
