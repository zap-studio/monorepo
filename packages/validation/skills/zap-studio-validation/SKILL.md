---
name: zap-studio-validation
description: "Use when validating values against Standard Schema schemas (Zod, Valibot, ArkType, …) with @zap-studio/validation: standardValidate (async-safe), standardValidateSync, throwOnError with ValidationError, createStandardValidator and createStandardValidatorSync factories, and isStandardSchema detection. Also use when code needs one library-agnostic validation call or a single error type across schema libraries in a project that depends on @zap-studio/validation."
---

# @zap-studio/validation

Library-agnostic helpers for validating values with any Standard Schema implementation.

## Quick start

```ts
import { standardValidate, ValidationError } from "@zap-studio/validation";

const result = await standardValidate(input, userSchema);
if (result.issues) console.error(result.issues);
else console.log(result.value);

// or get the value directly and throw on failure:
const user = await standardValidate(input, userSchema, { throwOnError: true });
```

## How it behaves

- `standardValidate` handles sync and async schemas, so it's the default choice.
- `standardValidateSync` is only for code that must stay synchronous end to end, with schemas known to validate synchronously.
- `throwOnError: true` returns the parsed value and throws one `ValidationError` type, whatever the schema library.
- Bind a schema once with the validator factories when it's reused across many calls.
- `isStandardSchema(value)` is a runtime type guard.

## Pitfalls

- Without `throwOnError`, the helpers return the raw result; check `result.issues` before reading `result.value`.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: first validation and throwOnError
- `references/async-validation.md`: standardValidate
- `references/synchronous-validation.md`: standardValidateSync and when to use it
- `references/create-validators.md`: reusable validator factories
- `references/runtime-schema-detection.md`: isStandardSchema
- `references/errors.md`: ValidationError
