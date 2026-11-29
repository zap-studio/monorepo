import type { RuleMap } from "./_prefixed.ts";

export const stylexRules: RuleMap = {
  "no-conflicting-props": "error",
  "no-nonstandard-styles": "error",
  "valid-shorthands": "error",
  "valid-styles": "error",

  "no-legacy-contextual-styles": "error",
  "no-lookahead-selectors": "error",
  // dead code, autofixable, not a correctness break
  "no-unused": "error",
  // pure key-ordering convention
  "sort-keys": "error",
  // only bites once a project adopts the .stylex.ts theme-file convention
  "enforce-extension": "error",
};
