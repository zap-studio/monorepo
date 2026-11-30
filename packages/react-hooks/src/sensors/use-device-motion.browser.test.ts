import { describe, expect, it, vi } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { useDeviceMotion } from "./use-device-motion.ts";

describe("useDeviceMotion", () => {
  it("starts with all-null motion and supported reflecting DeviceMotionEvent", async () => {
    const { result } = await renderHook(() => useDeviceMotion());

    expect(result.current.acceleration).toBeNull();
    expect(result.current.accelerationIncludingGravity).toBeNull();
    expect(result.current.rotationRate).toBeNull();
    expect(result.current.interval).toBe(0);
    expect(result.current.supported).toBe(
      typeof DeviceMotionEvent !== "undefined"
    );
  });

  it("updates when a devicemotion event fires", async () => {
    const { result } = await renderHook(() => useDeviceMotion());

    await act(async () => {
      window.dispatchEvent(
        new DeviceMotionEvent("devicemotion", {
          acceleration: { x: 1, y: 2, z: 3 },
          interval: 16,
        })
      );
    });

    expect(result.current.acceleration?.x).toBe(1);
    expect(result.current.acceleration?.y).toBe(2);
    expect(result.current.acceleration?.z).toBe(3);
    expect(result.current.interval).toBe(16);
  });

  it("resolves true from requestPermission when no permission gate exists", async () => {
    const gate = Reflect.getOwnPropertyDescriptor(
      DeviceMotionEvent,
      "requestPermission"
    );
    Reflect.deleteProperty(DeviceMotionEvent, "requestPermission");

    const { result } = await renderHook(() => useDeviceMotion());

    await expect(result.current.requestPermission()).resolves.toBe(true);

    if (gate) {
      Object.defineProperty(DeviceMotionEvent, "requestPermission", gate);
    }
  });

  it("resolves according to the iOS permission gate when present", async () => {
    const requestPermission = vi
      .fn<() => Promise<"granted">>()
      .mockResolvedValue("granted");
    Object.defineProperty(DeviceMotionEvent, "requestPermission", {
      configurable: true,
      value: requestPermission,
    });

    const { result } = await renderHook(() => useDeviceMotion());

    await expect(result.current.requestPermission()).resolves.toBe(true);
    expect(requestPermission).toHaveBeenCalledTimes(1);

    Reflect.deleteProperty(DeviceMotionEvent, "requestPermission");
  });

  it("reports supported: false when DeviceMotionEvent is unavailable", async () => {
    const original = window.DeviceMotionEvent;
    Reflect.deleteProperty(window, "DeviceMotionEvent");

    const { result } = await renderHook(() => useDeviceMotion());

    expect(result.current.supported).toBe(false);

    Object.defineProperty(window, "DeviceMotionEvent", {
      configurable: true,
      value: original,
    });
  });
});
