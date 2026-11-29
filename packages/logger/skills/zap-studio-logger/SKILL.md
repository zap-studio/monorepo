---
name: zap-studio-logger
description: "Use when adding or configuring logging with @zap-studio/logger: ConsoleLogger with minLevel, output formats (classicFormat, jsonFormat, compactFormat, prettyFormat), the Logger interface for custom backends, passing a logger into @zap-studio/retry, fetch, webhooks or permit, and OpenTelemetry log correlation. Also use when someone wants to see what a @zap-studio package is doing internally, or forward its logs to pino or a hosted log service."
---

# @zap-studio/logger

One small `Logger` interface, one console-backed implementation, used optionally by the other `@zap-studio/*` packages.

## Quick start

```ts
import { ConsoleLogger } from "@zap-studio/logger";

const logger = new ConsoleLogger({ minLevel: "debug" }); // default minLevel is "info"
logger.info("server started", { port: 3000 });
```

## How it fits together

- Levels: `trace`, `debug`, `info`, `warn`, `error`, `fatal`; `minLevel: "none"` silences a logger.
- `ConsoleLogger` takes a `format` option: `classicFormat` (default), `jsonFormat`, `compactFormat` or `prettyFormat`, all exported from the package (see `formats.md`).
- `retry`, `fetch`, `webhooks` and `permit` accept an optional `logger`. Passing nothing means no logging calls at all.
- Any object with the six level methods is a `Logger`; no base class. That's how you forward logs to pino or a log aggregator.

## Pitfalls

- Don't wrap `console` yourself to hand a logger to a `@zap-studio` package; pass a `ConsoleLogger` or an object implementing `Logger`.
- Put structured data in the `context` argument, not interpolated into the message, so `jsonFormat` and `compactFormat` keep it as fields.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: ConsoleLogger, levels, passing a logger, custom Logger
- `references/formats.md`: built-in output formats and custom formatters
- `references/runtime-compatibility.md`: Node, Bun, Deno, browsers and Workers
- `references/opentelemetry.md`: OpenTelemetry integration
