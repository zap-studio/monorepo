import { afterEach, describe, expect, it, vi } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import { usePointerLock } from "./use-pointer-lock.ts";

const setPointerLockSupport = (
  supported: boolean
): ReturnType<typeof vi.fn<() => void>> | undefined => {
  const exitPointerLock = supported ? vi.fn<() => void>() : undefined;
  Object.defineProperty(document, "exitPointerLock", {
    configurable: true,
    value: exitPointerLock,
  });
  return exitPointerLock;
};

const setPointerLockElement = (element: Element | null) => {
  Object.defineProperty(document, "pointerLockElement", {
    configurable: true,
    value: element,
  });
};

afterEach(() => {
  setPointerLockSupport(true);
  setPointerLockElement(null);
});

describe("usePointerLock", () => {
  it("reports supported: true when the Pointer Lock API exists", async () => {
    setPointerLockSupport(true);

    const { result } = await renderHook(() => usePointerLock());

    expect(result.current.supported).toBe(true);
    expect(result.current.locked).toBe(false);
  });

  it("reports supported: false when the Pointer Lock API is unavailable", async () => {
    setPointerLockSupport(false);

    const { result } = await renderHook(() => usePointerLock());

    expect(result.current.supported).toBe(false);
  });

  it("requests a lock on the ref'd element", async () => {
    setPointerLockSupport(true);
    const requestPointerLock = vi.fn<() => Promise<void>>(() =>
      Promise.resolve()
    );
    const element = asTestDouble<HTMLDivElement>({ requestPointerLock });

    const { result } = await renderHook(() => usePointerLock<HTMLDivElement>());
    result.current.ref.current = element;

    await act(async () => {
      await result.current.request();
    });

    expect(requestPointerLock).toHaveBeenCalledTimes(1);
  });

  it("does not request a lock when no element is attached to the ref", async () => {
    setPointerLockSupport(true);

    const { result } = await renderHook(() => usePointerLock());

    await act(async () => {
      await result.current.request();
    });

    expect(result.current.locked).toBe(false);
  });

  it("becomes locked when pointerlockchange fires with the ref'd element locked", async () => {
    setPointerLockSupport(true);
    const element = asTestDouble<HTMLDivElement>({
      requestPointerLock: vi.fn<() => Promise<void>>(),
    });

    const { result } = await renderHook(() => usePointerLock<HTMLDivElement>());
    result.current.ref.current = element;

    await act(async () => {
      setPointerLockElement(element);
      document.dispatchEvent(new Event("pointerlockchange"));
    });

    expect(result.current.locked).toBe(true);
  });

  it("becomes unlocked when pointerlockchange fires with a different element locked", async () => {
    setPointerLockSupport(true);
    const element = asTestDouble<HTMLDivElement>({
      requestPointerLock: vi.fn<() => Promise<void>>(),
    });
    const other = asTestDouble<HTMLDivElement>({
      requestPointerLock: vi.fn<() => Promise<void>>(),
    });

    const { result } = await renderHook(() => usePointerLock<HTMLDivElement>());
    result.current.ref.current = element;

    await act(async () => {
      setPointerLockElement(element);
      document.dispatchEvent(new Event("pointerlockchange"));
    });
    expect(result.current.locked).toBe(true);

    await act(async () => {
      setPointerLockElement(other);
      document.dispatchEvent(new Event("pointerlockchange"));
    });

    expect(result.current.locked).toBe(false);
  });

  it("calls document.exitPointerLock() on exit()", async () => {
    const exitPointerLock = setPointerLockSupport(true);

    const { result } = await renderHook(() => usePointerLock());

    await act(() => {
      result.current.exit();
    });

    expect(exitPointerLock).toHaveBeenCalledTimes(1);
  });

  it("no-ops request()/exit() when unsupported", async () => {
    setPointerLockSupport(false);

    const { result } = await renderHook(() => usePointerLock());

    await act(async () => {
      await result.current.request();
      result.current.exit();
    });

    expect(result.current.locked).toBe(false);
  });

  it("removes the pointerlockchange listener on unmount", async () => {
    setPointerLockSupport(true);
    const element = asTestDouble<HTMLDivElement>({
      requestPointerLock: vi.fn<() => Promise<void>>(),
    });

    const { result, unmount } = await renderHook(() =>
      usePointerLock<HTMLDivElement>()
    );
    result.current.ref.current = element;
    await unmount();

    await act(async () => {
      setPointerLockElement(element);
      document.dispatchEvent(new Event("pointerlockchange"));
    });

    expect(result.current.locked).toBe(false);
  });
});

describe("usePointerLock with an unattached ref", () => {
  it("stays false when another element releases the pointer lock", async () => {
    setPointerLockSupport(true);
    setPointerLockElement(null);

    const { result } = await renderHook(() => usePointerLock());

    await act(() => {
      document.dispatchEvent(new Event("pointerlockchange"));
    });

    expect(result.current.locked).toBe(false);
  });
});
