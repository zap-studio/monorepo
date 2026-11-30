import { describe, expect, it } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import { useOrientation } from "./use-orientation.ts";

const LANDSCAPE_PRIMARY = "landscape-primary";

const createOrientationMock = (
  initial: Pick<ScreenOrientation, "angle" | "type">
) => {
  const info = asTestDouble<ScreenOrientation>(new EventTarget());
  let state = { ...initial };

  Object.defineProperties(info, {
    angle: { configurable: true, get: () => state.angle },
    type: { configurable: true, get: () => state.type },
  });

  return {
    info,
    setState: (next: Partial<typeof state>) => {
      state = { ...state, ...next };
      info.dispatchEvent(new Event("change"));
    },
  };
};

const setScreenOrientation = (info: ScreenOrientation | undefined) => {
  Object.defineProperty(screen, "orientation", {
    configurable: true,
    get: () => info,
  });
};

describe("useOrientation", () => {
  it("reports the current orientation from screen.orientation", async () => {
    const { info } = createOrientationMock({
      angle: 90,
      type: LANDSCAPE_PRIMARY,
    });
    setScreenOrientation(info);

    const { result } = await renderHook(() => useOrientation());

    expect(result.current).toEqual({ angle: 90, type: LANDSCAPE_PRIMARY });
  });

  it("updates when screen.orientation fires a change event", async () => {
    const { info, setState } = createOrientationMock({
      angle: 0,
      type: "portrait-primary",
    });
    setScreenOrientation(info);

    const { result } = await renderHook(() => useOrientation());
    expect(result.current.angle).toBe(0);

    await act(async () => {
      setState({ angle: 180, type: "portrait-secondary" });
    });

    expect(result.current).toEqual({ angle: 180, type: "portrait-secondary" });
  });

  it("updates on the legacy window orientationchange event too", async () => {
    const { info, setState } = createOrientationMock({
      angle: 0,
      type: "portrait-primary",
    });
    setScreenOrientation(info);

    const { result } = await renderHook(() => useOrientation());

    await act(async () => {
      setState({ angle: 90, type: LANDSCAPE_PRIMARY });
      window.dispatchEvent(new Event("orientationchange"));
    });

    expect(result.current).toEqual({ angle: 90, type: LANDSCAPE_PRIMARY });
  });

  it("falls back to angle 0 when screen.orientation is unsupported", async () => {
    setScreenOrientation(undefined);

    const { result } = await renderHook(() => useOrientation());

    expect(result.current).toEqual({ angle: 0 });
  });
});
