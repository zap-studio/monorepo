---
name: zap-studio-retry
description: "Use when adding retries to async work with @zap-studio/retry: exponentialBackoff, linearBackoff, fixedDelay, jitter, custom RetryPolicy objects, runRetryPolicy with AbortSignal cancellation, attempt callbacks, non-throw mode, RetryError and AbortError, logging and tracing. Also use when a flaky network call or job needs backoff in a project that depends on @zap-studio/retry, instead of a hand-written retry loop."
---

# @zap-studio/retry

Reusable retry policies and a shared runner, so retries don't need hand-written loops.

## Quick start

```ts
import {
  exponentialBackoff,
  RetryError,
  runRetryPolicy,
} from "@zap-studio/retry";

const policy = exponentialBackoff({
  maxAttempts: 5,
  baseDelayMs: 100,
  maxDelayMs: 2_000,
});

try {
  const users = await runRetryPolicy(policy, async () => await fetchUsers());
} catch (error) {
  if (error instanceof RetryError)
    console.error(error.attempts, error.lastError);
  else throw error;
}
```

## How it behaves

- `maxAttempts` counts every attempt, including the first.
- The runner retries values the policy's `isKnownError` accepts, which by default means `error instanceof Error`. When the policy stops, throw mode throws `RetryError`. Values the check rejects skip the retries: throw mode rethrows them unchanged, and result mode wraps them in `RetryError`.
- `throwOnExhausted: false` returns a discriminated result (`result.ok`) instead of throwing.
- Pass `signal` to stop further attempts and cut a retry delay short. It does not stop an attempt that's already running, so forward the same signal to the work itself, as in `fetch(url, { signal })`. Cancellation throws `AbortError` in throw mode and comes back as `result.error` in result mode.
- Set `jitter: "full"` or `jitter: "equal"` in the `exponentialBackoff` or `linearBackoff` options when many clients may retry at once, so they don't retry in sync.

## Pitfalls

- Only retry operations that are safe to repeat (idempotent requests, reads); the runner can't know.
- Make the function throw on failures you want retried. For `@zap-studio/fetch` raw mode, pass `throwOnFetchError: true`.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: first policy and runner
- `references/running-policies.md`: runRetryPolicy options and callbacks
- `references/exponential-backoff.md`: exponentialBackoff
- `references/linear-backoff.md`: linearBackoff
- `references/fixed-delay.md`: fixedDelay
- `references/jitter.md`: randomizing delays
- `references/custom-policies.md`: writing a RetryPolicy
- `references/abort-signal.md`: cancellation
- `references/non-throw-mode.md`: result objects instead of exceptions
- `references/errors.md`: RetryError and AbortError
- `references/logging.md`: passing a Logger
- `references/opentelemetry.md`: tracing setup
