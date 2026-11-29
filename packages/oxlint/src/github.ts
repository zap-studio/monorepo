import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { prefixed } from "./_prefixed.ts";
import { resolvePlugin } from "./_resolve.ts";
import { githubRules } from "./_rules-github.ts";

export const githubJsPlugins: ExternalPluginEntry[] = [
  { name: "github", specifier: resolvePlugin("eslint-plugin-github") },
];

export const githubRulesFinal: DummyRuleMap = {
  ...prefixed("github", githubRules),
  "github/a11y-aria-label-is-well-formatted": "error",
  "github/a11y-no-title-attribute": "error",
  "github/a11y-no-visually-hidden-interactive-element": "error",
  "github/a11y-svg-has-accessible-name": "error",
};

const github: OxlintConfig = defineConfig({
  jsPlugins: githubJsPlugins,
  rules: githubRulesFinal,
});

export default github;
