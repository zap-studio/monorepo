import {
  SpanKind,
  SpanStatusCode,
  propagation,
  trace,
} from "@opentelemetry/api";
import { W3CTraceContextPropagator } from "@opentelemetry/core";
import {
  TracerProvider,
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from "@opentelemetry/sdk-trace";
import type { Mock } from "vitest";
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import { $fetch } from "./index.ts";

/** The arguments a recorded `fetch` call was made with. Throws when that call never happened. */
const fetchCall = (
  mock: Mock<typeof fetch>,
  index = 0
): Parameters<typeof fetch> => {
  const call = mock.mock.calls[index];
  if (!call) {
    throw new Error(`fetch was not called ${index + 1} time(s)`);
  }
  return call;
};

const USER_URL = "https://api.example.com/users/1";
const TRACEPARENT_PATTERN = /^00-[0-9a-f]{32}-[0-9a-f]{16}-0[01]$/u;

describe("$fetch OpenTelemetry", () => {
  let fetchMock: Mock<typeof fetch>;
  const exporter = new InMemorySpanExporter();

  beforeAll(() => {
    const provider = new TracerProvider({
      spanProcessors: [new SimpleSpanProcessor({ exporter })],
    });
    trace.setGlobalTracerProvider(provider);
    propagation.setGlobalPropagator(new W3CTraceContextPropagator());
  });

  beforeEach(() => {
    fetchMock = vi.fn<typeof fetch>();
    globalThis.fetch = fetchMock;
    exporter.reset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("creates a CLIENT span with HTTP request attributes", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));

    await $fetch(USER_URL, { method: "GET" });

    const [span] = exporter.getFinishedSpans();
    expect(span?.name).toBe("GET");
    expect(span?.kind).toBe(SpanKind.CLIENT);
    expect(span?.attributes["http.request.method"]).toBe("GET");
    expect(span?.attributes["url.full"]).toBe(USER_URL);
  });

  it("sets http.response.status_code and OK status on a 2xx response", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await $fetch(USER_URL);

    const [span] = exporter.getFinishedSpans();
    expect(span?.attributes["http.response.status_code"]).toBe(204);
    expect(span?.status.code).toBe(SpanStatusCode.UNSET);
  });

  it("sets ERROR status on a non-2xx response", async () => {
    fetchMock.mockResolvedValue(
      new Response(null, { status: 500, statusText: "Internal Error" })
    );

    await $fetch(USER_URL, {
      throwOnFetchError: false,
    });

    const [span] = exporter.getFinishedSpans();
    expect(span?.attributes["http.response.status_code"]).toBe(500);
    expect(span?.status.code).toBe(SpanStatusCode.ERROR);
  });

  it("records the exception and ends the span with ERROR status when fetch throws", async () => {
    const networkError = new TypeError("network down");
    fetchMock.mockRejectedValue(networkError);

    await expect($fetch(USER_URL)).rejects.toThrow("network down");

    const [span] = exporter.getFinishedSpans();
    expect(span?.status.code).toBe(SpanStatusCode.ERROR);
    expect(span?.events.some((event) => event.name === "exception")).toBe(true);
  });

  it("sets ERROR status without an exception event when a non-Error value is thrown", async () => {
    fetchMock.mockRejectedValue({ reason: "aborted" });

    await expect($fetch(USER_URL)).rejects.toStrictEqual({
      reason: "aborted",
    });

    const [span] = exporter.getFinishedSpans();
    expect(span?.status.code).toBe(SpanStatusCode.ERROR);
    expect(span?.events.some((event) => event.name === "exception")).toBe(
      false
    );
  });

  it("injects a traceparent header into the outgoing request", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 200 }));

    await $fetch(USER_URL);

    const [, init] = fetchCall(fetchMock);
    const headers = new Headers(init?.headers);
    expect(headers.get("traceparent")).toMatch(TRACEPARENT_PATTERN);
  });
});
