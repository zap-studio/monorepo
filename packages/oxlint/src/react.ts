import type { DummyRuleMap, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

export const reactPlugins: NonNullable<OxlintConfig["plugins"]> = ["react"];

export const reactRules: DummyRuleMap = {
  "react/rules-of-hooks": "error",
  "react/exhaustive-deps": "error",
  "react/iframe-missing-sandbox": "error",
  "react/jsx-no-comment-textnodes": "error",
  "react/jsx-no-constructed-context-values": "error",
  "react/jsx-no-script-url": "error",
  "react/no-namespace": "error",
  "react/no-object-type-as-default-prop": "error",
  "react/no-unstable-nested-components": "error",
  "react/style-prop-object": "error",
  "react/button-has-type": "error",
  "react/checked-requires-onchange-or-readonly": "error",
  "react/display-name": "error",
  "react/jsx-curly-brace-presence": "error",
  "react/jsx-fragments": "error",
  "react/jsx-no-target-blank": ["error", { forms: true }],
  "react/jsx-no-useless-fragment": "error",
  "react/jsx-pascal-case": "error",
  "react/no-clone-element": "error",
  "react/no-danger": "error",
  "react/no-react-children": "error",
  "react/no-redundant-should-component-update": "error",
  "react/no-unescaped-entities": "error",
  "react/prefer-es6-class": "error",
  "react/prefer-function-component": "error",
  "react/self-closing-comp": "error",
};

const react: OxlintConfig = defineConfig({
  plugins: reactPlugins,
  rules: reactRules,
});

export default react;
