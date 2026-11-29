import type { RuleMap } from "./_prefixed.ts";

export const playwrightRules: RuleMap = {
  "consistent-spacing-between-blocks": "error",
  "expect-expect": "error",
  "max-nested-describe": "error",
  "missing-playwright-await": "error",
  "no-commented-out-tests": "error",
  "no-conditional-expect": "error",
  "no-conditional-in-test": "error",
  "no-duplicate-hooks": "error",
  "no-duplicate-slow": "error",
  "no-element-handle": "error",
  "no-eval": "error",
  "no-focused-test": "error",
  "no-force-option": "error",
  "no-nested-step": "error",
  "no-networkidle": "error",
  "no-nth-methods": "error",
  "no-page-pause": "error",
  "no-skipped-test": "error",
  "no-slowed-test": "error",
  "no-standalone-expect": "error",
  "no-unnecessary-assertions": "error",
  "no-unsafe-references": "error",
  "no-unused-locators": "error",
  "no-useless-await": "error",
  "no-useless-not": "error",
  "no-wait-for-navigation": "error",
  "no-wait-for-selector": "error",
  "no-wait-for-timeout": "error",
  "prefer-comparison-matcher": "error",
  "prefer-equality-matcher": "error",
  "prefer-hooks-in-order": "error",
  "prefer-hooks-on-top": "error",
  "prefer-locator": "error",
  "prefer-native-locators": "error",
  "prefer-strict-equal": "error",
  "prefer-to-be": "error",
  "prefer-to-contain": "error",
  "prefer-to-have-count": "error",
  "prefer-to-have-length": "error",
  "prefer-web-first-assertions": "error",
  "require-to-pass-timeout": "error",
  "require-to-throw-message": "error",
  "require-top-level-describe": "error",
  "valid-describe-callback": "error",
  "valid-expect": "error",
  "valid-expect-in-promise": "error",
  "valid-test-tags": "error",
  "valid-title": "error",

  // needs a project-specific numeric threshold this shared preset can't hardcode
  "max-expects": "off",
  // locator-strategy opinion, not correctness; getByTitle is legitimate for
  // icon-only elements lacking aria-label
  "no-get-by-title": "off",
  // blanket-disallows all hooks without options to scope it down; too disruptive
  "no-hooks": "off",
  // locator-strategy opinion; disallows page.locator() entirely without an
  // allowlist, too aggressive without visibility into real test files
  "no-raw-locators": "off",
  // opt-in allowlist rules, no-op with nothing to restrict by default
  "no-restricted-locators": "off",
  "no-restricted-matchers": "off",
  "no-restricted-roles": "off",
  // subjective convention, conflicts with HTTP-verb/proper-noun titles (e.g. "GET /api/users")
  "prefer-lowercase-title": "off",
  // plausible, but no real Playwright test files here yet to confirm false-positive rate
  "require-hook": "off",
  // forces expect.soft everywhere, changes failure-accumulation semantics broadly
  "require-soft-assertions": "off",
  // needs a tagging convention/workflow this repo doesn't have
  "require-tags": "off",
};
