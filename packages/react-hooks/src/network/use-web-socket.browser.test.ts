import { afterEach, describe, expect, it } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { useWebSocket } from "./use-web-socket.ts";

const SOCKET_URL = "wss://example.com";

class MockWebSocket extends EventTarget {
  static readonly instances: MockWebSocket[] = [];
  closed = false;
  sent: unknown[] = [];
  readonly url: string;

  constructor(url: string) {
    super();
    this.url = url;
    MockWebSocket.instances.push(this);
  }

  close() {
    this.closed = true;
    this.dispatchEvent(new Event("close"));
  }

  send(data: unknown) {
    this.sent.push(data);
  }
}

const installMockWebSocket = () => {
  MockWebSocket.instances.length = 0;
  Object.defineProperty(window, "WebSocket", {
    configurable: true,
    value: MockWebSocket,
  });
};

afterEach(() => {
  Reflect.deleteProperty(window, "WebSocket");
});

describe("useWebSocket", () => {
  it('starts as "connecting" and opens a socket for the given url', async () => {
    installMockWebSocket();

    const { result } = await renderHook(() => useWebSocket(SOCKET_URL));

    expect(result.current.status).toBe("connecting");
    expect(MockWebSocket.instances).toHaveLength(1);
    expect(MockWebSocket.instances[0]?.url).toBe(SOCKET_URL);
  });

  it.each([
    { event: "open", expectedStatus: "open" },
    { event: "close", expectedStatus: "closed" },
    { event: "error", expectedStatus: "closed" },
  ])(
    'becomes "$expectedStatus" when the socket receives a(n) $event event',
    async ({ event, expectedStatus }) => {
      installMockWebSocket();
      const { result } = await renderHook(() => useWebSocket(SOCKET_URL));

      await act(async () => {
        MockWebSocket.instances[0]?.dispatchEvent(new Event(event));
      });

      expect(result.current.status).toBe(expectedStatus);
    }
  );

  it("captures the last message received", async () => {
    installMockWebSocket();
    const { result } = await renderHook(() => useWebSocket(SOCKET_URL));

    await act(async () => {
      MockWebSocket.instances[0]?.dispatchEvent(
        new MessageEvent("message", { data: "hello" })
      );
    });

    expect(result.current.lastMessage?.data).toBe("hello");
  });

  it("send() forwards to the underlying socket", async () => {
    installMockWebSocket();
    const { result } = await renderHook(() => useWebSocket(SOCKET_URL));

    await act(async () => {
      result.current.send("ping");
    });

    expect(MockWebSocket.instances[0]?.sent).toEqual(["ping"]);
  });

  it("close() closes the underlying socket", async () => {
    installMockWebSocket();
    const { result } = await renderHook(() => useWebSocket(SOCKET_URL));

    await act(async () => {
      result.current.close();
    });

    expect(MockWebSocket.instances[0]?.closed).toBe(true);
  });

  it('stays "closed" and opens no socket when url is undefined', async () => {
    installMockWebSocket();

    const { result } = await renderHook(() => useWebSocket(undefined));

    expect(result.current.status).toBe("closed");
    expect(MockWebSocket.instances).toHaveLength(0);
  });

  it("opens a new socket when the url changes", async () => {
    installMockWebSocket();
    const { rerender } = await renderHook(({ url }) => useWebSocket(url), {
      initialProps: { url: "wss://a.example.com" },
    });

    await rerender({ url: "wss://b.example.com" });

    expect(MockWebSocket.instances).toHaveLength(2);
    expect(MockWebSocket.instances[1]?.url).toBe("wss://b.example.com");
  });

  it("closes the socket and removes listeners on unmount", async () => {
    installMockWebSocket();
    const { unmount } = await renderHook(() => useWebSocket(SOCKET_URL));

    await unmount();

    expect(MockWebSocket.instances[0]?.closed).toBe(true);
  });
});
