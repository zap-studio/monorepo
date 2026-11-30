import { describe, expect, it } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import { useVisualViewport } from "./use-visual-viewport.ts";

const createVisualViewportMock = (initial: {
  height: number;
  offsetLeft: number;
  offsetTop: number;
  pageLeft: number;
  pageTop: number;
  scale: number;
  width: number;
}) => {
  const viewport = asTestDouble<VisualViewport>(new EventTarget());
  let state = { ...initial };

  Object.defineProperties(viewport, {
    height: { configurable: true, get: () => state.height },
    offsetLeft: { configurable: true, get: () => state.offsetLeft },
    offsetTop: { configurable: true, get: () => state.offsetTop },
    pageLeft: { configurable: true, get: () => state.pageLeft },
    pageTop: { configurable: true, get: () => state.pageTop },
    scale: { configurable: true, get: () => state.scale },
    width: { configurable: true, get: () => state.width },
  });

  return {
    setState: (next: Partial<typeof state>) => {
      state = { ...state, ...next };
      viewport.dispatchEvent(new Event("resize"));
    },
    viewport,
  };
};

const setWindowVisualViewport = (viewport: VisualViewport | null) => {
  Object.defineProperty(window, "visualViewport", {
    configurable: true,
    value: viewport,
  });
};

describe("useVisualViewport", () => {
  it("reports the current window.visualViewport", async () => {
    const { viewport } = createVisualViewportMock({
      height: 500,
      offsetLeft: 0,
      offsetTop: 0,
      pageLeft: 0,
      pageTop: 0,
      scale: 1,
      width: 375,
    });
    setWindowVisualViewport(viewport);

    const { result } = await renderHook(() => useVisualViewport());

    expect(result.current).toEqual({
      height: 500,
      offsetLeft: 0,
      offsetTop: 0,
      pageLeft: 0,
      pageTop: 0,
      scale: 1,
      width: 375,
    });
  });

  it("updates when visualViewport fires a resize event (e.g. on-screen keyboard)", async () => {
    const { setState, viewport } = createVisualViewportMock({
      height: 500,
      offsetLeft: 0,
      offsetTop: 0,
      pageLeft: 0,
      pageTop: 0,
      scale: 1,
      width: 375,
    });
    setWindowVisualViewport(viewport);

    const { result } = await renderHook(() => useVisualViewport());
    expect(result.current.height).toBe(500);

    await act(async () => {
      setState({ height: 300 });
    });

    expect(result.current.height).toBe(300);
  });

  it("falls back to defaults when visualViewport is unsupported", async () => {
    setWindowVisualViewport(null);

    const { result } = await renderHook(() => useVisualViewport());

    expect(result.current).toEqual({
      height: 0,
      offsetLeft: 0,
      offsetTop: 0,
      pageLeft: 0,
      pageTop: 0,
      scale: 1,
      width: 0,
    });
  });
});
