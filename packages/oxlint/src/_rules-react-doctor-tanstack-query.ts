import type { RuleMap } from "./_prefixed.ts";

export const reactDoctorTanstackQueryRules: RuleMap = {
  "query-destructure-result": "error",
  "query-floating-mutate-async": "error",
  "query-mutation-missing-invalidation": "error",
  "query-no-mutation-in-effect-as-read": "error",
  "query-no-query-in-effect": "error",
  "query-no-rest-destructuring": "error",
  "query-no-usequery-for-mutation": "error",
  "query-no-void-query-fn": "error",
  "query-stable-query-client": "error",
};
