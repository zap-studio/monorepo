#!/usr/bin/env node

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = fileURLToPath(new URL("../..", import.meta.url));
const docsBaseUrl = "https://github.com/zap-studio/monorepo/blob/main/docs";

const sharedDocsFolders = new Map<string, string>([
  ["store-react", "store"],
  ["webmcp-react", "webmcp"],
]);

const docsFolderFor = (packageName: string): string =>
  sharedDocsFolders.get(packageName) ?? packageName;

const codePattern = /(```[\s\S]*?```|`[^`\n]*`)/gu;

const rewriteLinks = (markdown: string, docsFolder: string, shipped: Set<string>): string =>
  markdown
    .split(codePattern)
    .map((part, index) => (index % 2 === 1 ? part : rewriteProseLinks(part, docsFolder, shipped)))
    .join("");

const rewriteProseLinks = (markdown: string, docsFolder: string, shipped: Set<string>): string =>
  markdown.replaceAll(/\]\((?!https?:|#|mailto:)([^)\s]+)\)/gu, (match, target: string) => {
    const [path = "", hash = ""] = target.split("#");
    const suffix = hash === "" ? "" : `#${hash}`;
    if (path.startsWith("../")) {
      return `](${docsBaseUrl}/${path.slice(3)}${suffix})`;
    }
    if (path !== "" && !shipped.has(path)) {
      return `](${docsBaseUrl}/${docsFolder}/${path}${suffix})`;
    }
    return match;
  });

let copied = 0;
for (const packageName of readdirSync(join(repoRoot, "packages"))) {
  const skillsDir = join(repoRoot, "packages", packageName, "skills");
  if (!existsSync(skillsDir)) {
    continue;
  }
  for (const skillName of readdirSync(skillsDir)) {
    const skillDir = join(skillsDir, skillName);
    const skillFile = join(skillDir, "SKILL.md");
    if (!existsSync(skillFile)) {
      continue;
    }
    const pages = [
      ...new Set(
        [...readFileSync(skillFile, "utf-8").matchAll(/`references\/([\w.-]+\.md)`/gu)].flatMap(
          ([, page]) => (page === undefined ? [] : [page]),
        ),
      ),
    ];
    const docsFolder = docsFolderFor(packageName);
    const referencesDir = join(skillDir, "references");
    rmSync(referencesDir, { force: true, recursive: true });
    mkdirSync(referencesDir, { recursive: true });
    const shipped = new Set(pages);
    for (const page of pages) {
      const source = join(repoRoot, "docs", docsFolder, page);
      if (!existsSync(source)) {
        throw new Error(
          `${skillName}: references/${page} has no source at docs/${docsFolder}/${page}`,
        );
      }
      writeFileSync(
        join(referencesDir, page),
        rewriteLinks(readFileSync(source, "utf-8"), docsFolder, shipped),
      );
      copied += 1;
    }
  }
}

console.log(`Bundled ${copied} reference pages into package skills.`);
