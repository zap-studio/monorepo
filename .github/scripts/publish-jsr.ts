import { execFileSync } from "node:child_process";
import { globSync, readFileSync } from "node:fs";

const parseJson = (text: string): unknown => JSON.parse(text);

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const readStringField = (path: string, key: string): string => {
  const manifest = parseJson(readFileSync(path, "utf-8"));
  const value =
    typeof manifest === "object" && manifest !== null
      ? new Map<string, unknown>(Object.entries(manifest)).get(key)
      : undefined;
  if (typeof value !== "string") {
    throw new TypeError(`${path} has no string "${key}" field`);
  }
  return value;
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

for (const config of globSync("packages/*/jsr.json")) {
  const dir = config.slice(0, -"/jsr.json".length);
  const name = readStringField(config, "name");
  if (!released.has(name)) {
    continue;
  }

  const version = readStringField(`${dir}/package.json`, "version");
  console.log(`Publishing ${name}@${version} to JSR`);
  execFileSync(deno, ["publish", "--set-version", version, "--allow-dirty"], {
    cwd: dir,
    stdio: "inherit",
  });
}
