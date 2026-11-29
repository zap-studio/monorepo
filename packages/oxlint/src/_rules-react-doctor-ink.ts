import type { RuleMap } from "./_prefixed.ts";

export const reactDoctorInkRules: RuleMap = {
  "ink-ctrl-c-handler-requires-exit-option": "error",
  "ink-no-bare-process-exit": "error",
  "ink-no-direct-raw-mode": "error",
  "ink-no-dom-host-elements": "error",
  "ink-no-dom-router": "error",
  "ink-no-focus-in-render": "error",
  "ink-no-layout-inside-text": "error",
  "ink-no-live-hooks-in-render-to-string": "error",
  "ink-no-measure-element-in-render": "error",
  "ink-no-multiple-static": "error",
  "ink-no-raw-text": "error",
  "ink-no-repeated-render": "error",
  "ink-prefer-use-animation": "error",
  "ink-prefer-use-paste": "error",
  "ink-static-is-append-only": "error",
  "ink-static-requires-key": "error",
  "ink-use-reactive-window-size": "error",
  "ink-use-string-width-for-cursor": "error",
  "ink-use-suspend-terminal": "error",
  "ink-valid-aria-semantics": "error",

  // retired upstream — always a no-op per the rule's own metadata
  "ink-newline-inside-text": "off",
  "ink-suspense-requires-concurrent": "off",
};
