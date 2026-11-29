---
name: zap-studio-permit
description: "Use when writing authorization code with @zap-studio/permit: defining resources with Standard Schema, actions, context, createPolicy with allow/deny/when, conditions (and, or, not, hasRole with hierarchies), merging policies, scaling policies across files, PolicyError, logging and tracing. Also use when someone asks who can do what to which resource, RBAC/ABAC rules, or permission checks in a project that depends on @zap-studio/permit."
---

# @zap-studio/permit

Type-safe, declarative authorization. A policy answers "can this context perform this action on this resource?" from resources (Standard Schema), actions and rules.

## Building blocks

```ts
import type { Actions, Resources } from "@zap-studio/permit";

import { z } from "zod";

const resources = {
  post: z.object({
    id: z.string(),
    authorId: z.string(),
    visibility: z.enum(["public", "private"]),
  }),
} satisfies Resources;

const actions = {
  post: ["read", "write", "delete"],
} as const satisfies Actions<typeof resources>;
```

Then `createPolicy(...)` wires resources, actions and rules built with `allow()`, `deny()` and `when(condition)`. See `getting-started.md` for a complete policy and how to check it.

## How it behaves

- Conditions compose with `and`, `or` and `not`; `hasRole(role, hierarchy?)` handles role inheritance.
- Checks resolve to `false` instead of throwing on denial. `PolicyError` is for invalid configuration or evaluation failures.
- Split large policies by resource and combine them with `mergePoliciesAnd` / `mergePoliciesOr`.

## Pitfalls

- Use `satisfies Resources` and `as const satisfies Actions` exactly as above; without them, action names lose their literal types and autocomplete.
- Keep resources and actions in one central module so every policy shares the same definitions.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: resources, actions, context, first policy
- `references/declarative-policies.md`: createPolicy, allow, deny, when
- `references/conditions.md`: and, or, not and custom conditions
- `references/roles.md`: RBAC and role hierarchies
- `references/merging-policies.md`: mergePoliciesAnd and mergePoliciesOr
- `references/scaling-policies.md`: organizing many resources and rules
- `references/standard-schema.md`: Zod, Valibot and ArkType examples
- `references/errors.md`: PolicyError and error handling
- `references/logging.md`: passing a Logger
- `references/opentelemetry.md`: tracing setup
