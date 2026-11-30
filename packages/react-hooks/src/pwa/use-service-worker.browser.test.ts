import { afterEach, describe, expect, it, vi } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import { useServiceWorker } from "./use-service-worker.ts";

const createInstallingWorker = (): ServiceWorker => {
  const worker = asTestDouble<ServiceWorker>(new EventTarget());
  Object.defineProperty(worker, "state", {
    configurable: true,
    value: "installing",
    writable: true,
  });
  return worker;
};

const createRegistration = (
  installing: ServiceWorker | null
): ServiceWorkerRegistration => {
  const registration = asTestDouble<ServiceWorkerRegistration>(
    new EventTarget()
  );
  Object.defineProperty(registration, "installing", {
    configurable: true,
    value: installing,
  });
  return registration;
};

const setServiceWorkerContainer = (
  container:
    | {
        controller: ServiceWorker | null;
        getRegistration: () => Promise<ServiceWorkerRegistration | undefined>;
      }
    | undefined
) => {
  Object.defineProperty(navigator, "serviceWorker", {
    configurable: true,
    value: container,
  });
};

afterEach(() => {
  setServiceWorkerContainer(undefined);
});

describe("useServiceWorker", () => {
  it("reports supported: false when navigator.serviceWorker is unavailable", async () => {
    setServiceWorkerContainer(undefined);

    const { result } = await renderHook(() => useServiceWorker());

    expect(result.current.supported).toBe(false);
    expect(result.current.registration).toBeUndefined();
  });

  it("reports supported: true and picks up an existing registration", async () => {
    const registration = createRegistration(null);
    setServiceWorkerContainer({
      controller: null,
      getRegistration: () => Promise.resolve(registration),
    });

    const { result } = await renderHook(() => useServiceWorker());

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.supported).toBe(true);
    expect(result.current.registration).toBe(registration);
    expect(result.current.updateAvailable).toBe(false);
  });

  it("stays without a registration when getRegistration() resolves undefined", async () => {
    setServiceWorkerContainer({
      controller: null,
      getRegistration: () => Promise.resolve(undefined),
    });

    const { result } = await renderHook(() => useServiceWorker());

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.registration).toBeUndefined();
  });

  it("becomes updateAvailable: true once a new worker installs while a controller is active", async () => {
    const worker = createInstallingWorker();
    const registration = createRegistration(worker);
    setServiceWorkerContainer({
      controller: asTestDouble<ServiceWorker>({}),
      getRegistration: () => Promise.resolve(registration),
    });

    const { result } = await renderHook(() => useServiceWorker());

    await act(async () => {
      await Promise.resolve();
      registration.dispatchEvent(new Event("updatefound"));
    });

    await act(async () => {
      Object.defineProperty(worker, "state", {
        configurable: true,
        value: "installed",
      });
      worker.dispatchEvent(new Event("statechange"));
    });

    expect(result.current.updateAvailable).toBe(true);
  });

  it("does not flag updateAvailable when installed with no active controller (first install)", async () => {
    const worker = createInstallingWorker();
    const registration = createRegistration(worker);
    setServiceWorkerContainer({
      controller: null,
      getRegistration: () => Promise.resolve(registration),
    });

    const { result } = await renderHook(() => useServiceWorker());

    await act(async () => {
      await Promise.resolve();
      registration.dispatchEvent(new Event("updatefound"));
    });

    await act(async () => {
      Object.defineProperty(worker, "state", {
        configurable: true,
        value: "installed",
      });
      worker.dispatchEvent(new Event("statechange"));
    });

    expect(result.current.updateAvailable).toBe(false);
  });

  it("ignores updatefound when the registration has no installing worker", async () => {
    const registration = createRegistration(null);
    setServiceWorkerContainer({
      controller: asTestDouble<ServiceWorker>({}),
      getRegistration: () => Promise.resolve(registration),
    });

    const { result } = await renderHook(() => useServiceWorker());

    await act(async () => {
      await Promise.resolve();
      registration.dispatchEvent(new Event("updatefound"));
    });

    expect(result.current.updateAvailable).toBe(false);
  });

  it("ignores a resolved registration if the component unmounted first", async () => {
    let resolveRegistration: (
      value: ServiceWorkerRegistration | undefined
    ) => void = vi.fn<(value: ServiceWorkerRegistration | undefined) => void>();
    const pending = new Promise<ServiceWorkerRegistration | undefined>(
      (resolve) => {
        resolveRegistration = resolve;
      }
    );
    setServiceWorkerContainer({
      controller: null,
      getRegistration: () => pending,
    });

    const { result, unmount } = await renderHook(() => useServiceWorker());
    await unmount();

    await act(async () => {
      resolveRegistration(createRegistration(null));
      await pending;
    });

    expect(result.current.registration).toBeUndefined();
  });
});
