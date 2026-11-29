---
name: zap-studio-env
description: "Use when defining, validating or reading environment variables with @zap-studio/env: createEnvironment with server/client/shared schemas, clientPrefix, runtimeEnv or runtimeEnvStrict, extends, hosting presets, generateEnvironmentExample for .env.example, and its EnvironmentValidationError. Also use when a project that depends on @zap-studio/env needs a new env var, a typed env object, or fails on startup with missing or invalid env vars."
---

# @zap-studio/env

Validates an env object you already have (`process.env`, `import.meta.env`, dotenv output, …) against Standard Schema schemas (Zod, Valibot, ArkType, …) and returns a fully typed `env`.

## Quick start

```ts
import { createEnvironment } from "@zap-studio/env";
import { z } from "zod";

export const env = createEnvironment({
  server: { DATABASE_URL: z.url() },
  client: { NEXT_PUBLIC_API_URL: z.url() },
  clientPrefix: "NEXT_PUBLIC_",
  runtimeEnvStrict: {
    DATABASE_URL: process.env.DATABASE_URL,
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  },
});
```

## How it behaves

- Three buckets: `server` (server-only), `client` (readable everywhere, shipped to the browser) and `shared` (no split). `clientPrefix` is required as soon as `client` is declared.
- Reading a `server` key off the server throws, instead of silently returning `undefined`. `isServer` defaults to `typeof window === "undefined"`; set it when that guess is wrong (some edge or SSR runtimes).
- Validation failures throw `EnvironmentValidationError`, which lists every invalid key at once.

## Pitfalls

- List client vars one per line in `runtimeEnvStrict` (`X: process.env.X`). Bundlers only inline literal `process.env.X` reads; spreading `process.env` leaves client vars undefined in the browser bundle.
- When adding a var, add it to the schema and to `runtimeEnvStrict`, and regenerate `.env.example` with `generateEnvironmentExample` if the project keeps one.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: install, first schema, reading values
- `references/server-client-shared.md`: the three buckets, clientPrefix and the access guard
- `references/advanced-options.md`: runtimeEnv vs runtimeEnvStrict, partial builds, empty strings
- `references/extends.md`: reusing schemas across apps and packages
- `references/presets.md`: typed vars your hosting platform sets
- `references/generate-env-example.md`: generating .env.example from a schema
- `references/errors.md`: the three structured errors
- `references/opentelemetry.md`: tracing setup
