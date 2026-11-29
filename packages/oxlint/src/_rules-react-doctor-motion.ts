import type { RuleMap } from "./_prefixed.ts";

export const reactDoctorMotionRules: RuleMap = {
  "motion-animate-presence-must-outlive-child": "error",
  "motion-animate-presence-requires-key": "error",
  "motion-animate-presence-wait-single-child": "error",
  "motion-create-in-render": "error",
  "motion-drag-axis-constraint-mismatch": "error",
  "motion-imperative-animation-in-render": "error",
  "motion-keyframe-times-mismatch": "error",
  "motion-layout-on-inline-element": "error",
  "motion-unstable-layout-id-in-iteration": "error",
  "motion-use-transform-range-length": "error",
  "motion-value-constructor-in-render": "error",
  "motion-value-subscription-in-render": "error",
};
