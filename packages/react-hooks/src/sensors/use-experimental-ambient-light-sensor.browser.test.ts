import { afterEach, describe, expect, it, vi } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import { useExperimentalAmbientLightSensor } from "./use-experimental-ambient-light-sensor.ts";

const createSensorMock = (reading: { illuminance: number }) => {
  const sensor = asTestDouble<
    EventTarget & {
      activated: boolean;
      illuminance: number;
      onerror: ((event: Event & { error: DOMException }) => void) | null;
      onreading: ((event: Event) => void) | null;
      start: () => void;
      stop: () => void;
    }
  >(new EventTarget());
  sensor.activated = false;
  sensor.illuminance = reading.illuminance;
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
    fireReading: (next: { illuminance: number }) => {
      sensor.illuminance = next.illuminance;
      sensor.onreading?.(new Event("reading"));
    },
    sensor,
  };
};

const stubAmbientLightSensor = (
  sensor?: ReturnType<typeof createSensorMock>["sensor"]
) => {
  const AmbientLightSensorCtor = vi
    .fn<
      () =>
        | (EventTarget & {
            activated: boolean;
            illuminance: number;
            onerror: ((event: Event & { error: DOMException }) => void) | null;
            onreading: ((event: Event) => void) | null;
            start: () => void;
            stop: () => void;
          })
        | undefined
    >()
    .mockImplementation(function AmbientLightSensor() {
      return sensor;
    });
  vi.stubGlobal("AmbientLightSensor", AmbientLightSensorCtor);
  return AmbientLightSensorCtor;
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useExperimentalAmbientLightSensor", () => {
  it("reports supported: false when the Generic Sensor API is unavailable", async () => {
    vi.stubGlobal("AmbientLightSensor", undefined);

    const { result } = await renderHook(() =>
      useExperimentalAmbientLightSensor()
    );

    expect(result.current.supported).toBe(false);
    expect(result.current.reading).toBeUndefined();
  });

  it("reports supported: true when window.AmbientLightSensor exists", async () => {
    stubAmbientLightSensor();

    const { result } = await renderHook(() =>
      useExperimentalAmbientLightSensor()
    );

    expect(result.current.supported).toBe(true);
  });

  it("start() returns false without constructing a sensor when unsupported", async () => {
    vi.stubGlobal("AmbientLightSensor", undefined);

    const { result } = await renderHook(() =>
      useExperimentalAmbientLightSensor()
    );
    let started = false;
    await act(() => {
      started = result.current.start();
    });

    expect(started).toBe(false);
  });

  it("start() reports the reading and updates on subsequent readings", async () => {
    const { sensor, fireReading } = createSensorMock({ illuminance: 300 });
    stubAmbientLightSensor(sensor);

    const { result } = await renderHook(() =>
      useExperimentalAmbientLightSensor()
    );

    await act(() => {
      result.current.start();
    });

    expect(result.current.reading).toEqual({ illuminance: 300 });
    expect(result.current.activated).toBe(true);

    await act(() => {
      fireReading({ illuminance: 450 });
    });

    expect(result.current.reading).toEqual({ illuminance: 450 });
  });

  it("reports a permission/policy failure through error", async () => {
    const { sensor, fireError } = createSensorMock({ illuminance: 0 });
    stubAmbientLightSensor(sensor);
    const domException = new DOMException(
      "Permission denied",
      "NotAllowedError"
    );

    const { result } = await renderHook(() =>
      useExperimentalAmbientLightSensor()
    );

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
    const { sensor } = createSensorMock({ illuminance: 300 });
    stubAmbientLightSensor(sensor);

    const { result } = await renderHook(() =>
      useExperimentalAmbientLightSensor()
    );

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
