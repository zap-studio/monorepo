---
name: zap-studio-webhooks
description: "Use when receiving webhooks with @zap-studio/webhooks: createWebhookRouter with a prefix, registering routes with Standard Schema payload validation, handler context (payload, request, rawBody, path), HMAC signature verification or a custom verify function, before/after/onError hooks, and plugging router.handle into Bun, Deno, Workers, Next.js or Hono. Also use when someone asks to handle Stripe/GitHub-style webhook events in a project that depends on @zap-studio/webhooks."
---

# @zap-studio/webhooks

Schema-first, type-safe webhook routing on the Web API `Request`/`Response`.

## Quick start

```ts
import { createWebhookRouter } from "@zap-studio/webhooks";
import { z } from "zod";

const router = createWebhookRouter({ prefix: "/webhooks" });

router.register("/payments/succeeded", {
  schema: z.object({ id: z.string(), amount: z.number().positive() }),
  handler: ({ payload }) => Response.json(`processed ${payload.id}`), // payload typed from the schema
});

export const POST = (request: Request) => router.handle(request); // e.g. a Next.js route handler
```

## How it behaves

- Route keys start with `/` and are relative to the prefix. The prefix is normalized; `""` or `"/"` mounts at the root.
- Handlers get `payload`, `request`, `rawBody` (exact bytes) and `path`. Returning nothing responds `200` with `"ok"`.
- Built-in responses: `404` for unknown paths (body never read), `400` with `issues` on validation failure, `500` when a hook, verifier or handler throws (customize with `onError`).
- Verification: a built-in HMAC verifier with constant-time comparison, or your own `verify` function.

## Pitfalls

- Pass the `Request` through untouched. Middleware that reads or re-serializes the body breaks signature verification, which recomputes the HMAC from `rawBody`.
- For plain Node `http` servers, use a fetch-to-Node bridge such as srvx or @hono/node-server.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: router, routes, handlers and runtimes
- `references/type-safe-routing.md`: schema-inferred payload types
- `references/verification.md`: HMAC and custom verification
- `references/lifecycle-hooks.md`: before, after and onError
- `references/web-api-native.md`: Request/Response integration per runtime
- `references/standard-schema.md`: Zod, Valibot and ArkType payloads
- `references/logging.md`: passing a Logger
- `references/opentelemetry.md`: tracing setup
