#!/usr/bin/env node

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const docsBaseUrl = "https://github.com/zap-studio/monorepo/blob/main/docs";

const sharedDocsFolders = new Map<string, string>([
  ["store-react", "store"],
  ["webmcp-react", "webmcp"],
]);

const docsFolderFor = (packageName: string): string =>
  sharedDocsFolders.get(packageName) ?? packageName;

const codePattern = /(?<code>```[\s\S]*?```|`[^`\n]*`)/gu;

const rewriteLinks = (
  markdown: string,
  docsFolder: string,
  shipped: Set<string>
): string =>
  markdown
    .split(codePattern)
    .map((part, index) =>
      index % 2 === 1 ? part : rewriteProseLinks(part, docsFolder, shipped)
    )
    .join("");

const rewriteProseLinks = (
  markdown: string,
  docsFolder: string,
  shipped: Set<string>
): string =>
  markdown.replaceAll(
    /\]\((?!https?:|#|mailto:)(?<target>[^)\s]+)\)/gu,
    (match, target: string) => {
      const [linkPath = "", hash = ""] = target.split("#");
      const suffix = hash === "" ? "" : `#${hash}`;
      if (linkPath.startsWith("../")) {
        return `](${docsBaseUrl}/${linkPath.slice(3)}${suffix})`;
      }
      if (linkPath !== "" && !shipped.has(linkPath)) {
        return `](${docsBaseUrl}/${docsFolder}/${linkPath}${suffix})`;
      }
      return match;
    }
  );

let copied = 0;
for (const packageName of readdirSync(path.join(repoRoot, "packages"))) {
  const skillsDir = path.join(repoRoot, "packages", packageName, "skills");
  if (!existsSync(skillsDir)) {
    continue;
  }
  for (const skillName of readdirSync(skillsDir)) {
    const skillDir = path.join(skillsDir, skillName);
    const skillFile = path.join(skillDir, "SKILL.md");
    if (!existsSync(skillFile)) {
      continue;
    }
    const pages = [
      ...new Set(
        [
          ...readFileSync(skillFile, "utf-8").matchAll(
            /`references\/(?<page>[\w.-]+\.md)`/gu
          ),
        ].flatMap(([, page]) => (page === undefined ? [] : [page]))
      ),
    ];
    const docsFolder = docsFolderFor(packageName);
    const referencesDir = path.join(skillDir, "references");
    rmSync(referencesDir, { force: true, recursive: true });
    mkdirSync(referencesDir, { recursive: true });
    const shipped = new Set(pages);
    for (const page of pages) {
      const source = path.join(repoRoot, "docs", docsFolder, page);
      if (!existsSync(source)) {
        throw new Error(
          `${skillName}: references/${page} has no source at docs/${docsFolder}/${page}`
        );
      }
      writeFileSync(
        path.join(referencesDir, page),
        rewriteLinks(readFileSync(source, "utf-8"), docsFolder, shipped)
      );
      copied += 1;
    }
  }
}

console.log(`Bundled ${copied} reference pages into package skills.`);
