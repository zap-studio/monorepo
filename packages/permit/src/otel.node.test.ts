import { context, trace } from "@opentelemetry/api";
import { AsyncLocalStorageContextManager } from "@opentelemetry/context-async-hooks";
import {
  TracerProvider,
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from "@opentelemetry/sdk-trace";
import type { StandardSchemaV1 } from "@zap-studio/validation";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { allow, createPolicy, mergePoliciesOr } from "./index.ts";
import type { Actions, Resources } from "./types.ts";

// SAFETY: one place to cast test doubles and fake fixtures to a type they do not
// fully match. This keeps `as unknown as X` chains out of the test body.
const asTestDouble = <T>(value: unknown): T => value as T;

const createSchema = <T>(): StandardSchemaV1<T, T> => ({
  "~standard": {
    validate: (value: unknown) => ({ value: asTestDouble<T>(value) }),
    vendor: "test",
    version: 1,
  },
});

interface Post {
  authorId: string;
  id: string;
}

const resources = { post: createSchema<Post>() } satisfies Resources;
const actions = {
  post: ["read"],
} as const satisfies Actions<typeof resources>;

interface TestContext {
  user: { id: string };
}

describe("permit OpenTelemetry active context", () => {
  const spanExporter = new InMemorySpanExporter();

  beforeAll(() => {
    context.setGlobalContextManager(
      new AsyncLocalStorageContextManager().enable()
    );
    const provider = new TracerProvider({
      spanProcessors: [new SimpleSpanProcessor({ exporter: spanExporter })],
    });
    trace.setGlobalTracerProvider(provider);
  });

  beforeEach(() => {
    spanExporter.reset();
  });

  const post: Post = { authorId: "user-1", id: "1" };

  it("makes the check span active while the rule runs, so nested work sees it", async () => {
    let activeSpanIdDuringRule: string | undefined;

    const policy = createPolicy<TestContext, typeof resources, typeof actions>({
      actions,
      resources,
      rules: {
        post: {
          read: () => {
            activeSpanIdDuringRule = trace
              .getActiveSpan()
              ?.spanContext().spanId;
            return "allow";
          },
        },
      },
    });

    await policy.can({ user: { id: "user-1" } }, "post:read", post);

    const [span] = spanExporter.getFinishedSpans();
    expect(activeSpanIdDuringRule).toBe(span?.spanContext().spanId);
  });

  it("nests a merged policy's constituent check spans under the composite span", async () => {
    const policyA = createPolicy<TestContext, typeof resources, typeof actions>(
      {
        actions,
        resources,
        rules: { post: { read: allow() } },
      }
    );
    const policyB = createPolicy<TestContext, typeof resources, typeof actions>(
      {
        actions,
        resources,
        rules: { post: { read: allow() } },
      }
    );
    const merged = mergePoliciesOr(policyA, policyB);

    await merged.can({ user: { id: "user-1" } }, "post:read", post);

    const spans = spanExporter.getFinishedSpans();
    const composite = spans.find(
      (span) => span.parentSpanContext === undefined
    );
    const constituents = spans.filter((span) => span !== composite);

    expect(composite).toBeDefined();
    expect(constituents).toHaveLength(2);
    for (const span of constituents) {
      expect(span.parentSpanContext?.spanId).toBe(
        composite?.spanContext().spanId
      );
    }
  });
});
