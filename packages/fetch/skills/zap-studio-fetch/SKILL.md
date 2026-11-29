---
name: zap-studio-fetch
description: "Use when making HTTP requests with @zap-studio/fetch: $fetch, api.get/post/put/patch/delete, createFetch clients with baseURL and default headers, Standard Schema response validation, the json body option, FetchError and ValidationError handling, logging and OpenTelemetry. Also use when someone wants typed, validated API calls or a configured HTTP client in a project that depends on @zap-studio/fetch."
---

# @zap-studio/fetch

A small `fetch` wrapper that validates JSON responses against a Standard Schema (Zod, Valibot, ArkType, …) and types the result from that schema.

## Quick start

```ts
import { api, createFetch } from "@zap-studio/fetch";
import { z } from "zod";

const User = z.object({ id: z.number(), name: z.string() });
const user = await api.get("https://api.example.com/users/1", User); // typed, validated

const { api: client } = createFetch({
  baseURL: "https://api.example.com",
  headers: { Authorization: `Bearer ${token}` },
});
await client.post("/users", User, { json: { name: "Ada" } });
```

## Two modes

- **Validated:** `$fetch(input, schema, options?)` (and the `api.*` helpers with a schema) parse JSON, validate it and return the typed value.
- **Raw:** `$fetch(input, options?)` behaves like native `fetch` and returns the `Response`. Pass `throwOnFetchError: true` to throw on non-2xx.

## Errors

- `FetchError` for non-2xx responses (has `status`), `ValidationError` (from `@zap-studio/validation`) when the body doesn't match the schema. Native network errors still propagate as-is.

## Pitfalls

- Prefer passing a schema over `as` casts on `response.json()`: the schema is the runtime check the types rely on.
- Use the `json` option for request bodies instead of `JSON.stringify` plus a manual `Content-Type` header.
- `createFetch` returns an independent `{ api, $fetch }` pair bound to its defaults; create one per API instead of repeating `baseURL` and headers on every call.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: install and first validated request
- `references/validated-fetch-mode.md`: schema-validated requests
- `references/raw-fetch-mode.md`: native Response mode
- `references/api-methods.md`: api.get, post, put, patch, delete
- `references/create-fetch.md`: configured clients: baseURL, headers, query, error defaults
- `references/json-convenience.md`: the json body option
- `references/validation.md`: how validation works and which libraries
- `references/errors.md`: FetchError, ValidationError and what else can throw
- `references/logging.md`: passing a Logger
- `references/opentelemetry.md`: tracing setup
