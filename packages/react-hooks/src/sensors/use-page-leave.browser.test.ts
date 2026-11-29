import { describe, expect, it, vi } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { usePageLeave } from "./use-page-leave.ts";

const dispatchMouseOut = (relatedTarget: EventTarget | null) => {
  const event = new MouseEvent("mouseout", { relatedTarget });
  document.dispatchEvent(event);
};

describe("usePageLeave", () => {
  it("calls the handler when the pointer leaves the viewport", async () => {
    const onPageLeave = vi.fn<() => void>();
    await renderHook(() => {
      usePageLeave(onPageLeave);
    });

    await act(async () => {
      dispatchMouseOut(null);
    });

    expect(onPageLeave).toHaveBeenCalledTimes(1);
  });

  it("does not call the handler when moving between elements inside the page", async () => {
    const onPageLeave = vi.fn<() => void>();
    await renderHook(() => {
      usePageLeave(onPageLeave);
    });

    await act(async () => {
      dispatchMouseOut(document.body);
    });

    expect(onPageLeave).not.toHaveBeenCalled();
  });

  it("always calls the latest handler without re-subscribing", async () => {
    const firstHandler = vi.fn<() => void>();
    const secondHandler = vi.fn<() => void>();
    const { rerender } = await renderHook(
      ({ handler }) => {
        usePageLeave(handler);
      },
      {
        initialProps: { handler: firstHandler },
      },
    );

    await rerender({ handler: secondHandler });

    await act(async () => {
      dispatchMouseOut(null);
    });

    expect(firstHandler).not.toHaveBeenCalled();
    expect(secondHandler).toHaveBeenCalledTimes(1);
  });
});
