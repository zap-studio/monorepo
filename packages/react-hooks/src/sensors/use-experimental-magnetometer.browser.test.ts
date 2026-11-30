import { afterEach, describe, expect, it, vi } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import { useExperimentalMagnetometer } from "./use-experimental-magnetometer.ts";

const createSensorMock = (reading: { x: number; y: number; z: number }) => {
  const sensor = asTestDouble<
    EventTarget & {
      activated: boolean;
      onerror: ((event: Event & { error: DOMException }) => void) | null;
      onreading: ((event: Event) => void) | null;
      start: () => void;
      stop: () => void;
      x: number;
      y: number;
      z: number;
    }
  >(new EventTarget());
  sensor.activated = false;
  sensor.x = reading.x;
  sensor.y = reading.y;
  sensor.z = reading.z;
  sensor.onreading = null;
  sensor.onerror = null;
  sensor.start = vi.fn<() => void>(() => {
    sensor.activated = true;
    sensor.onreading?.(new Event("reading"));
  });
  sensor.stop = vi.fn<() => void>(() => {
    sensor.activated = false;
  });

  return {
    fireError: (error: DOMException) => {
      sensor.onerror?.(Object.assign(new Event("error"), { error }));
    },
    fireReading: (next: { x: number; y: number; z: number }) => {
      sensor.x = next.x;
      sensor.y = next.y;
      sensor.z = next.z;
      sensor.onreading?.(new Event("reading"));
    },
    sensor,
  };
};

const stubMagnetometer = (
  sensor?: ReturnType<typeof createSensorMock>["sensor"]
) => {
  const MagnetometerCtor = vi
    .fn<
      () =>
        | (EventTarget & {
            activated: boolean;
            onerror: ((event: Event & { error: DOMException }) => void) | null;
            onreading: ((event: Event) => void) | null;
            start: () => void;
            stop: () => void;
            x: number;
            y: number;
            z: number;
          })
        | undefined
    >()
    .mockImplementation(function Magnetometer() {
      return sensor;
    });
  vi.stubGlobal("Magnetometer", MagnetometerCtor);
  return MagnetometerCtor;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useExperimentalMagnetometer", () => {
  it("reports supported: false when the Generic Sensor API is unavailable", async () => {
    vi.stubGlobal("Magnetometer", undefined);

    const { result } = await renderHook(() => useExperimentalMagnetometer());

    expect(result.current.supported).toBe(false);
    expect(result.current.reading).toBeUndefined();
  });

  it("reports supported: true when window.Magnetometer exists", async () => {
    stubMagnetometer();

    const { result } = await renderHook(() => useExperimentalMagnetometer());

    expect(result.current.supported).toBe(true);
  });

  it("start() returns false without constructing a sensor when unsupported", async () => {
    vi.stubGlobal("Magnetometer", undefined);

    const { result } = await renderHook(() => useExperimentalMagnetometer());
    let started = false;
    await act(() => {
      started = result.current.start();
    });

    expect(started).toBe(false);
  });

  it("start() reports the reading and updates on subsequent readings", async () => {
    const { sensor, fireReading } = createSensorMock({ x: 1, y: 2, z: 3 });
    stubMagnetometer(sensor);

    const { result } = await renderHook(() => useExperimentalMagnetometer());

    await act(() => {
      result.current.start();
    });

    expect(result.current.reading).toEqual({ x: 1, y: 2, z: 3 });
    expect(result.current.activated).toBe(true);

    await act(() => {
      fireReading({ x: 4, y: 5, z: 6 });
    });

    expect(result.current.reading).toEqual({ x: 4, y: 5, z: 6 });
  });

  it("reports a permission/policy failure through error", async () => {
    const { sensor, fireError } = createSensorMock({ x: 0, y: 0, z: 0 });
    stubMagnetometer(sensor);
    const domException = new DOMException(
      "Permission denied",
      "NotAllowedError"
    );

    const { result } = await renderHook(() => useExperimentalMagnetometer());

    await act(() => {
      result.current.start();
    });
    await act(() => {
      fireError(domException);
    });

    expect(result.current.error).toBe(domException);
    expect(result.current.activated).toBe(false);
  });

  it("stop() stops the sensor and resets activated", async () => {
    const { sensor } = createSensorMock({ x: 1, y: 2, z: 3 });
    stubMagnetometer(sensor);

    const { result } = await renderHook(() => useExperimentalMagnetometer());

    await act(() => {
      result.current.start();
    });
    expect(result.current.activated).toBe(true);

    await act(() => {
      result.current.stop();
    });

    expect(result.current.activated).toBe(false);
    expect(sensor.stop).toHaveBeenCalled();
  });
});
