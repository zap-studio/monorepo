import type { Rolldown } from "tsdown";

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import { defineConfig } from "tsdown";

interface BundledPackage {
  name: string;
  version: string;
  license: string;
  licenseText: string | undefined;
}

const findPackageRoot = (moduleId: string): string | undefined => {
  const marker = `${sep}node_modules${sep}`;
  const index = moduleId.lastIndexOf(marker);
  if (index === -1) {
    return undefined;
  }
  const rest = moduleId.slice(index + marker.length).split(sep);
  const nameParts = rest[0]?.startsWith("@") === true ? rest.slice(0, 2) : rest.slice(0, 1);
  return join(moduleId.slice(0, index + marker.length), ...nameParts);
};

const readManifestField = (manifest: unknown, key: string): string | undefined => {
  if (typeof manifest !== "object" || manifest === null) {
    return undefined;
  }
  const value = new Map<string, unknown>(Object.entries(manifest)).get(key);
  return typeof value === "string" ? value : undefined;
};

const readBundledPackage = (root: string): BundledPackage => {
  const manifest: unknown = JSON.parse(readFileSync(join(root, "package.json"), "utf-8"));
  const licenseFile = readdirSync(root).find((file) => /^(?:licen[cs]e|copying)/iu.test(file));
  return {
    name: readManifestField(manifest, "name") ?? root,
    version: readManifestField(manifest, "version") ?? "0.0.0",
    license: readManifestField(manifest, "license") ?? "UNKNOWN",
    licenseText:
      licenseFile === undefined ? undefined : readFileSync(join(root, licenseFile), "utf-8"),
  };
};

const thirdPartyLicenses = (): Rolldown.Plugin => ({
  name: "zap-studio:third-party-licenses",
  generateBundle(_options, bundle) {
    const roots = new Set<string>();
    for (const output of Object.values(bundle)) {
      if (output.type !== "chunk") {
        continue;
      }
      for (const moduleId of output.moduleIds) {
        const root = findPackageRoot(moduleId);
        if (root !== undefined && existsSync(join(root, "package.json"))) {
          roots.add(root);
        }
      }
    }
    const packages = [...roots]
      .map((root) => readBundledPackage(root))
      .toSorted((a, b) => a.name.localeCompare(b.name));
    if (packages.length === 0) {
      return;
    }
    const sections = packages.map(
      (pkg) =>
        `## ${pkg.name}@${pkg.version} (${pkg.license})\n\n${pkg.licenseText?.trim() ?? "No license file shipped with this package."}\n`,
    );
    this.emitFile({
      type: "asset",
      fileName: "THIRD-PARTY-LICENSES.md",
      source: `# Third-party licenses\n\nThese packages are bundled into \`@zap-studio/oxlint\`'s \`dist\`.\n\n${sections.join("\n")}`,
    });
  },
});

export default defineConfig({
  platform: "node",
  fixedExtension: false,
  sourcemap: false,
  dts: { sourcemap: false },
  deps: { onlyBundle: false },
  plugins: [thirdPartyLicenses()],
});
