import type { RuleMap } from "./_prefixed.ts";

export const tailwindcssRules: RuleMap = {
  "no-contradicting-classname": "error",

  // consistency preferences, all autofixable
  "classnames-order": "error",
  "enforces-negative-arbitrary-values": "error",
  "enforces-shorthand": "error",
  "important-modifier-suffix": "error",
  "no-unnecessary-arbitrary-value": "error",

  // blanket-disallows all arbitrary values, too opinionated/disruptive as a shared default
  "no-arbitrary-value": "off",
  // needs the project's own tailwind config/design tokens wired into settings.tailwindcss.classnames,
  // otherwise flags every non-utility classname (cva variants, CSS module classes, third-party classnames)
  "no-custom-classname": "off",
};
