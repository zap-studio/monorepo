import { execFileSync } from "node:child_process";
import { globSync, readFileSync } from "node:fs";

interface JsrPackage {
  dir: string;
  name: string;
  version: string;
  internalDependencies: string[];
}

const parseJson = (text: string): unknown => JSON.parse(text);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const toMap = (value: unknown): Map<string, unknown> =>
  typeof value === "object" && value !== null
    ? new Map<string, unknown>(Object.entries(value))
    : new Map<string, unknown>();

const readManifest = (path: string): Map<string, unknown> =>
  toMap(parseJson(readFileSync(path, "utf-8")));

const readStringField = (path: string, key: string): string => {
  const value = readManifest(path).get(key);
  if (typeof value !== "string") {
    throw new TypeError(`${path} has no string "${key}" field`);
  }
  return value;
};

const readInternalDependencies = (path: string): string[] => {
  const manifest = readManifest(path);
  const names = [
    ...toMap(manifest.get("dependencies")).keys(),
    ...toMap(manifest.get("peerDependencies")).keys(),
  ];
  return [...new Set(names.filter((name) => name.startsWith("@zap-studio/")))];
};

const sortDependenciesFirst = (packages: JsrPackage[]): JsrPackage[] => {
  const byName = new Map(packages.map((pkg) => [pkg.name, pkg]));
  const ordered: JsrPackage[] = [];
  const visited = new Set<string>();
  const visit = (pkg: JsrPackage): void => {
    if (visited.has(pkg.name)) {
      return;
    }
    visited.add(pkg.name);
    for (const dependency of pkg.internalDependencies) {
      const internal = byName.get(dependency);
      if (internal !== undefined) {
        visit(internal);
      }
    }
    ordered.push(pkg);
  };
  for (const pkg of packages) {
    visit(pkg);
  }
  return ordered;
};

const deno = process.env.DENO_BIN;
if (deno === undefined || deno === "") {
  throw new Error("DENO_BIN is not set");
}

const releasedInput = parseJson(process.env.RELEASED ?? "[]");
const released = new Set(isStringArray(releasedInput) ? releasedInput : []);
if (released.size === 0) {
  console.log("No released packages, nothing to publish to JSR.");
  process.exit(0);
}

const packages = globSync("packages/*/jsr.json")
  .map((config): JsrPackage => {
    const dir = config.slice(0, -"/jsr.json".length);
    return {
      dir,
      name: readStringField(config, "name"),
      version: readStringField(`${dir}/package.json`, "version"),
      internalDependencies: readInternalDependencies(`${dir}/package.json`),
    };
  })
  .filter((pkg) => released.has(pkg.name));

for (const { dir, name, version } of sortDependenciesFirst(packages)) {
  console.log(`Publishing ${name}@${version} to JSR`);
  execFileSync(deno, ["publish", "--set-version", version, "--allow-dirty"], {
    cwd: dir,
    stdio: "inherit",
  });
}
