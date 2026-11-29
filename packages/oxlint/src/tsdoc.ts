import type { DummyRuleMap, ExternalPluginEntry, OxlintConfig } from "oxlint";

import { defineConfig } from "oxlint";

import { resolvePlugin } from "./_resolve.ts";

export const tsdocPlugins: NonNullable<OxlintConfig["plugins"]> = ["jsdoc"];

export const tsdocJsPlugins: ExternalPluginEntry[] = [
  { name: "jsdoc-js", specifier: resolvePlugin("eslint-plugin-jsdoc") },
  { name: "tsdoc", specifier: resolvePlugin("eslint-plugin-tsdoc") },
];

const exportDeclaration = ":matches(ExportNamedDeclaration, ExportDefaultDeclaration)";
const publicMember =
  ':not([accessibility="private"], [accessibility="protected"], [key.type="PrivateIdentifier"], [kind="set"])';

const publicApiContexts = [
  `${exportDeclaration} > :matches(ClassDeclaration, FunctionDeclaration)`,
  "ExportNamedDeclaration > :matches(TSDeclareFunction, TSEnumDeclaration, TSInterfaceDeclaration, TSTypeAliasDeclaration)",
  "ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > :matches(ArrowFunctionExpression, ClassExpression, FunctionExpression)",
  "ExportDefaultDeclaration > :matches(ArrowFunctionExpression, ClassExpression, FunctionExpression)",
  `${exportDeclaration} > ClassDeclaration > ClassBody > :matches(MethodDefinition, TSAbstractMethodDefinition)${publicMember}`,
];

const tsdocOnlyTags = [
  "alpha",
  "beta",
  "decorator",
  "defaultValue",
  "eventProperty",
  "experimental",
  "packageDocumentation",
  "privateRemarks",
  "remarks",
  "sealed",
  "typeParam",
  "virtual",
];

export const tsdocRules: DummyRuleMap = {
  "jsdoc-js/require-jsdoc": [
    "error",
    { contexts: publicApiContexts, enableFixer: false, require: { FunctionDeclaration: false } },
  ],
  "jsdoc/require-param": ["error", { checkDestructured: false }],
  "jsdoc/require-returns": "error",
  "jsdoc/check-tag-names": ["error", { definedTags: tsdocOnlyTags }],
  "tsdoc/syntax": "error",
};

export const tsdocOverrides: NonNullable<OxlintConfig["overrides"]> = [
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    plugins: tsdocPlugins,
    jsPlugins: tsdocJsPlugins,
    rules: tsdocRules,
  },
];

const tsdoc: OxlintConfig = defineConfig({
  overrides: tsdocOverrides,
});

export default tsdoc;
