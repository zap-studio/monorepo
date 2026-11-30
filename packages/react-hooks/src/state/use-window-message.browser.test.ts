import { describe, expect, it } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import { useWindowMessage } from "./use-window-message.ts";

const MESSAGE_ORIGIN = "https://example.com";
const TRUSTED_ORIGIN = "https://trusted.example";

describe("useWindowMessage", () => {
  it("starts with no lastMessage/lastError", async () => {
    const { result } = await renderHook(() => useWindowMessage<string>());

    expect(result.current.lastMessage).toBeUndefined();
    expect(result.current.lastError).toBeUndefined();
  });

  it("records a message event", async () => {
    const { result } = await renderHook(() => useWindowMessage<string>());

    await act(async () => {
      window.dispatchEvent(
        new MessageEvent("message", { data: "hello", origin: MESSAGE_ORIGIN })
      );
    });

    expect(result.current.lastMessage).toEqual({
      data: "hello",
      origin: MESSAGE_ORIGIN,
      source: null,
    });
  });

  it("filters out messages from other origins when originFilter is set", async () => {
    const { result } = await renderHook(() =>
      useWindowMessage<string>(TRUSTED_ORIGIN)
    );

    await act(async () => {
      window.dispatchEvent(
        new MessageEvent("message", {
          data: "untrusted",
          origin: "https://evil.example",
        })
      );
    });
    expect(result.current.lastMessage).toBeUndefined();

    await act(async () => {
      window.dispatchEvent(
        new MessageEvent("message", { data: "trusted", origin: TRUSTED_ORIGIN })
      );
    });
    expect(result.current.lastMessage?.data).toBe("trusted");
  });

  it("uses the latest originFilter without re-subscribing", async () => {
    // SAFETY: renderHook infers the initialProps type from this literal. The wider
    // type is only there to let `rerender` pass a defined originFilter string
    // later. The initial value itself really is undefined.
    const { rerender, result } = await renderHook(
      ({ originFilter }: { originFilter: string | undefined }) =>
        useWindowMessage<string>(originFilter),
      { initialProps: { originFilter: undefined as string | undefined } }
    );

    await rerender({ originFilter: TRUSTED_ORIGIN });

    await act(async () => {
      window.dispatchEvent(
        new MessageEvent("message", {
          data: "untrusted",
          origin: "https://evil.example",
        })
      );
    });

    expect(result.current.lastMessage).toBeUndefined();
  });

  it("records a messageerror event", async () => {
    const { result } = await renderHook(() => useWindowMessage<string>());
    const errorEvent = new MessageEvent("messageerror", {
      origin: MESSAGE_ORIGIN,
    });

    await act(async () => {
      window.dispatchEvent(errorEvent);
    });

    expect(result.current.lastError).toBe(errorEvent);
  });

  it("postMessage() forwards to the target window", async () => {
    const { result } = await renderHook(() => useWindowMessage<string>());
    const target = {
      postMessage: (message: unknown, targetOrigin: string) =>
        calls.push([message, targetOrigin]),
    };
    const calls: [unknown, string][] = [];

    await act(() => {
      result.current.postMessage(
        asTestDouble<Window>(target),
        "hi",
        MESSAGE_ORIGIN
      );
    });

    expect(calls).toEqual([["hi", MESSAGE_ORIGIN]]);
  });

  it("removes the message/messageerror listeners on unmount", async () => {
    const { result, unmount } = await renderHook(() =>
      useWindowMessage<string>()
    );
    await unmount();

    await act(async () => {
      window.dispatchEvent(
        new MessageEvent("message", {
          data: "after-unmount",
          origin: MESSAGE_ORIGIN,
        })
      );
    });

    expect(result.current.lastMessage).toBeUndefined();
  });
});
