import { SpanKind, SpanStatusCode, trace } from "@opentelemetry/api";
import {
  TracerProvider,
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from "@opentelemetry/sdk-trace";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { z } from "zod";

import { createEnvironment } from "./create-env.ts";
import { EnvironmentValidationError } from "./errors.ts";

const INVALID_PORT = "not-a-number";

describe("env OpenTelemetry", () => {
  const spanExporter = new InMemorySpanExporter();

  beforeAll(() => {
    const tracerProvider = new TracerProvider({
      spanProcessors: [new SimpleSpanProcessor({ exporter: spanExporter })],
    });
    trace.setGlobalTracerProvider(tracerProvider);
  });

  beforeEach(() => {
    spanExporter.reset();
  });

  it("creates an INTERNAL env.validate span with an OK status on success", () => {
    createEnvironment({
      server: { PORT: z.coerce.number() },
      runtimeEnv: { PORT: "3000" },
      isServer: true,
    });

    const [span] = spanExporter.getFinishedSpans();
    expect(span?.name).toBe("env.validate");
    expect(span?.kind).toBe(SpanKind.INTERNAL);
    expect(span?.status.code).toBe(SpanStatusCode.OK);
  });

  it("records the invalid keys and an ERROR status on failure, never the values", () => {
    try {
      createEnvironment({
        server: { PORT: z.coerce.number(), SECRET: z.string().min(1) },
        runtimeEnv: { PORT: INVALID_PORT, SECRET: "" },
      });
    } catch {
      // expected: EnvironmentValidationError, checked with the span below.
    }

    const [span] = spanExporter.getFinishedSpans();
    expect(span?.status.code).toBe(SpanStatusCode.ERROR);
    expect(span?.attributes["env.invalid_keys"]).toStrictEqual([
      "PORT",
      "SECRET",
    ]);
    expect(JSON.stringify(span?.events)).not.toContain(INVALID_PORT);
  });

  it("does not create a span when validation is skipped", () => {
    createEnvironment({
      server: { PORT: z.coerce.number() },
      runtimeEnv: { PORT: INVALID_PORT },
      skipValidation: true,
    });

    expect(spanExporter.getFinishedSpans()).toHaveLength(0);
  });

  it("still ends the span when onValidationError throws synchronously", () => {
    expect(() =>
      createEnvironment({
        server: { PORT: z.coerce.number() },
        runtimeEnv: { PORT: "nope" },
        onValidationError: (): never => {
          throw new Error("custom");
        },
      })
    ).toThrow("custom");

    const [span] = spanExporter.getFinishedSpans();
    expect(span?.status.code).toBe(SpanStatusCode.ERROR);
  });

  it("still marks the span as an error when a non-Error value is thrown", () => {
    const failure: unknown = "custom string failure";
    let caught: unknown;
    try {
      createEnvironment({
        server: { PORT: z.coerce.number() },
        runtimeEnv: { PORT: "nope" },
        onValidationError: (): never => {
          throw failure;
        },
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBe("custom string failure");
    const [span] = spanExporter.getFinishedSpans();
    expect(span?.status.code).toBe(SpanStatusCode.ERROR);
  });

  it("EnvironmentValidationError is still the error type when no onValidationError is given", () => {
    let caught: unknown;
    try {
      createEnvironment({
        server: { PORT: z.coerce.number() },
        runtimeEnv: { PORT: "nope" },
      });
    } catch (error) {
      caught = error;
    }

    expect(caught).toBeInstanceOf(EnvironmentValidationError);
  });
});
