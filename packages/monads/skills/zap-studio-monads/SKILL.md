---
name: zap-studio-monads
description: "Use when writing or refactoring TypeScript that returns Result, ResultAsync or Option from @zap-studio/monads: ok/err, some/none, pipe with curried combinators (map, andThen, match, unwrapOr, …), and wrapping promises in ResultAsync. Also use when someone wants typed errors instead of throw/try-catch, or explicit absence instead of null/undefined checks, in a project that depends on @zap-studio/monads."
---

# @zap-studio/monads

`Result`, `ResultAsync` and `Option` with Rust-style combinators: an explicit, typed alternative to throw/catch and to `null` checks.

## Quick start

```ts
import { err, ok, pipe, Result } from "@zap-studio/monads";

function parseAge(input: string): Result<number, string> {
  const value = Number(input);
  return Number.isNaN(value) ? err("not a number") : ok(value);
}

const message = pipe(
  parseAge("42"),
  Result.map((age) => age + 1),
  Result.match({
    ok: (age) => `Next year: ${age}`,
    err: (reason) => `Invalid: ${reason}`,
  })
);
```

## How it works

- Combinators are standalone, curried functions (`Result.map(fn)`), not methods. Compose them with `pipe(value, ...steps)`.
- `ResultAsync` wraps a `Promise<Result>` and is the one class: it's awaitable directly, and `await resultAsync` gives back the `Result`.
- Extract values with `unwrapOr` (default), `unwrapOrElse` (computed fallback) or `unwrap` (throws on `Err`, so keep it for cases you've already ruled out).

## Pitfalls

- Don't call combinators as methods (`result.map(...)`); they don't exist on the value.
- Don't mix styles in one function: return a `Result` and keep the failure in the type, instead of also throwing.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: first Result and pipe
- `references/result.md`: Result and its combinators
- `references/result-async.md`: ResultAsync for async work
- `references/option.md`: Option and its combinators
- `references/pipe.md`: composing combinators with pipe
