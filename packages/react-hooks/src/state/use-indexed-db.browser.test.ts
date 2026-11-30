import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import { useIndexedDB } from "./use-indexed-db.ts";

// `.error` is a raw string, not an Error instance — this matches real IndexedDB
// behavior, where `.error` is a DOMException (which does not extend Error), so
// these tests also exercise the `caught instanceof Error` false branch downstream.
interface FailingRequestFixture {
  error: string | undefined;
  onerror?: (() => void) | null;
  onsuccess?: (() => void) | null;
}

const makeFailingRequest = (errorMessage: string | undefined): IDBRequest => {
  const fake: FailingRequestFixture = {
    error: errorMessage,
  };
  queueMicrotask(() => fake.onerror?.());
  return asTestDouble<IDBRequest>(fake);
};

interface SuccessfulReadFixture {
  onsuccess?: (() => void) | null;
  result?: number;
}

interface FailingTransactionFixture<Store> {
  error: unknown;
  objectStore: () => Store;
  oncomplete?: (() => void) | null;
  onerror?: (() => void) | null;
}

const makeFailingTransaction = (error: unknown): IDBTransaction => {
  const fakeStore = {
    delete: vi.fn<(key: string) => IDBRequest>(),
    get: vi.fn<(key: string) => IDBRequest>(),
    put: vi.fn<(value: unknown, key: string) => IDBRequest>(),
  };
  const fake: FailingTransactionFixture<typeof fakeStore> = {
    error,
    objectStore: () => fakeStore,
  };
  queueMicrotask(() => fake.onerror?.());
  return asTestDouble<IDBTransaction>(fake);
};

// A fully-controlled fake IDBOpenDBRequest whose onupgradeneeded/onsuccess fire
// via a microtask, with a fake `db.transaction(...).objectStore(...).get()`
// wired to `getRequest` — lets tests control read-timing precisely, instead of
// racing a real (and much slower) native IndexedDB open.
const makeControlledOpenRequest = (options: {
  getRequest?: () => IDBRequest;
  storeExists: boolean;
}) => {
  let onupgradeneeded: (() => void) | undefined;
  let onsuccess: (() => void) | undefined;
  const createObjectStore = vi.fn<(name: string) => void>();
  const fakeDb = {
    close: vi.fn<() => void>(),
    createObjectStore,
    objectStoreNames: { contains: () => options.storeExists },
    transaction: () => ({ objectStore: () => ({ get: options.getRequest }) }),
  };
  const fake = {
    get onupgradeneeded() {
      return onupgradeneeded;
    },
    set onupgradeneeded(fn: (() => void) | undefined) {
      onupgradeneeded = fn;
    },
    get onsuccess() {
      return onsuccess;
    },
    // `openDatabase` assigns `onupgradeneeded` first, so by the time this setter
    // runs both handlers are in place. Firing from here rather than at fixture
    // creation keeps the fake independent of when the hook's effect runs.
    set onsuccess(fn: (() => void) | undefined) {
      onsuccess = fn;
      queueMicrotask(() => {
        onupgradeneeded?.();
        onsuccess?.();
      });
    },
    get onerror(): null {
      return null;
    },
    set onerror(_fn: unknown) {
      // never fires in this fake — open always "succeeds" here
    },
    result: fakeDb,
  };
  return { createObjectStore, request: asTestDouble<IDBOpenDBRequest>(fake) };
};

const deleteTestDatabase = async (): Promise<void> => {
  await new Promise<void>((resolve) => {
    const request = indexedDB.deleteDatabase("zap-studio-react-hooks");
    request.onsuccess = () => {
      resolve();
    };
    request.onerror = () => {
      resolve();
    };
    request.onblocked = () => {
      resolve();
    };
  });
};

beforeEach(async () => {
  await deleteTestDatabase();
});

afterEach(async () => {
  vi.restoreAllMocks();
  await deleteTestDatabase();
});

describe("useIndexedDB", () => {
  it('starts "loading" with the initial value', async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));

    expect(result.current.status).toBe("loading");
    expect(result.current.value).toBe(0);
  });

  it('becomes "ready" with the initial value when nothing is stored', async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));

    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    expect(result.current.value).toBe(0);
  });

  it("setValue() writes through and is read back on the next mount", async () => {
    const { result, unmount } = await renderHook(() =>
      useIndexedDB("count", 0)
    );
    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    await act(async () => {
      await result.current.setValue(5);
    });
    expect(result.current.value).toBe(5);

    await unmount();

    const { result: second } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(second.current.status).toBe("ready");
    });
    expect(second.current.value).toBe(5);
  });

  it("setValue() accepts a functional updater based on the latest value", async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    await act(async () => {
      await result.current.setValue((prev) => prev + 1);
    });
    await act(async () => {
      await result.current.setValue((prev) => prev + 1);
    });

    expect(result.current.value).toBe(2);
  });

  it("remove() clears the stored value and resets to the initial value", async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    await act(async () => {
      await result.current.setValue(5);
    });
    await act(async () => {
      await result.current.remove();
    });

    expect(result.current.value).toBe(0);
  });

  it("skips creating the object store when onupgradeneeded reports it already exists", async () => {
    const { createObjectStore, request } = makeControlledOpenRequest({
      storeExists: true,
    });
    vi.spyOn(indexedDB, "open").mockReturnValue(request);

    await renderHook(() => useIndexedDB("count", 0));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(createObjectStore).not.toHaveBeenCalled();
  });

  it("ignores a resolved read if the component unmounted first", async () => {
    // The read has to stay pending until after unmount: rendering flushes
    // microtasks, so a self-firing request would settle before unmount.
    let settleRead: (() => void) | undefined;
    const { request } = makeControlledOpenRequest({
      getRequest: () => {
        const fake: SuccessfulReadFixture = { result: 1 };
        settleRead = () => fake.onsuccess?.();
        return asTestDouble<IDBRequest>(fake);
      },
      storeExists: true,
    });
    vi.spyOn(indexedDB, "open").mockReturnValue(request);

    const { result, unmount } = await renderHook(() =>
      useIndexedDB("count", 0)
    );
    await vi.waitFor(() => {
      expect(settleRead).toBeDefined();
    });

    await unmount();

    await act(async () => {
      settleRead?.();
      await Promise.resolve();
    });

    expect(result.current.status).toBe("loading");
    expect(result.current.value).toBe(0);
  });

  it("ignores a failed read if the component unmounted first", async () => {
    let settleRead: (() => void) | undefined;
    const { request } = makeControlledOpenRequest({
      getRequest: () => {
        const fake: FailingRequestFixture = { error: "read boom" };
        settleRead = () => fake.onerror?.();
        return asTestDouble<IDBRequest>(fake);
      },
      storeExists: true,
    });
    vi.spyOn(indexedDB, "open").mockReturnValue(request);

    const { result, unmount } = await renderHook(() =>
      useIndexedDB("count", 0)
    );
    await vi.waitFor(() => {
      expect(settleRead).toBeDefined();
    });

    await unmount();

    await act(async () => {
      settleRead?.();
      await Promise.resolve();
    });

    expect(result.current.status).toBe("loading");
  });

  it("keeps separate values per key", async () => {
    const { result: a } = await renderHook(() => useIndexedDB("a", "x"));
    const { result: b } = await renderHook(() => useIndexedDB("b", "y"));
    await vi.waitFor(() => {
      expect(a.current.status).toBe("ready");
    });
    await vi.waitFor(() => {
      expect(b.current.status).toBe("ready");
    });

    await act(async () => {
      await a.current.setValue("changed");
    });

    expect(a.current.value).toBe("changed");
    expect(b.current.value).toBe("y");
  });
});

describe("useIndexedDB errors", () => {
  it('becomes "error" when opening the database fails', async () => {
    vi.spyOn(indexedDB, "open").mockImplementation(() =>
      asTestDouble<IDBOpenDBRequest>(makeFailingRequest("open boom"))
    );

    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    expect(result.current.error?.message).toBe("open boom");
  });

  it('becomes "error" when the initial read request fails', async () => {
    vi.spyOn(IDBObjectStore.prototype, "get").mockImplementation(() =>
      makeFailingRequest("read boom")
    );

    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    expect(result.current.error?.message).toBe("read boom");
  });

  it("falls back to a default message when opening fails without an `error`", async () => {
    vi.spyOn(indexedDB, "open").mockImplementation(() =>
      asTestDouble<IDBOpenDBRequest>(makeFailingRequest(undefined))
    );

    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    expect(result.current.error?.message).toBe("The IndexedDB request failed.");
  });

  it("falls back to a default message when the initial read fails without an `error`", async () => {
    vi.spyOn(IDBObjectStore.prototype, "get").mockImplementation(() =>
      makeFailingRequest(undefined)
    );

    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    expect(result.current.error?.message).toBe("The IndexedDB request failed.");
  });

  it("setValue() sets an error when the write transaction fails", async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    vi.spyOn(IDBDatabase.prototype, "transaction").mockImplementation(() =>
      makeFailingTransaction("write boom")
    );

    await act(async () => {
      await result.current.setValue(5);
    });

    expect(result.current.error?.message).toBe("write boom");
    expect(result.current.status).toBe("error");
  });

  it("setValue() passes through a real Error thrown by the transaction as-is", async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    vi.spyOn(IDBDatabase.prototype, "transaction").mockImplementation(() =>
      makeFailingTransaction(new Error("write boom (real)"))
    );

    await act(async () => {
      await result.current.setValue(5);
    });

    expect(result.current.error?.message).toBe("write boom (real)");
  });

  it("remove() passes through a real Error thrown by the transaction as-is", async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    vi.spyOn(IDBDatabase.prototype, "transaction").mockImplementation(() =>
      makeFailingTransaction(new Error("delete boom (real)"))
    );

    await act(async () => {
      await result.current.remove();
    });

    expect(result.current.error?.message).toBe("delete boom (real)");
  });

  it("remove() sets an error when the delete transaction fails", async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    vi.spyOn(IDBDatabase.prototype, "transaction").mockImplementation(() =>
      makeFailingTransaction("delete boom")
    );

    await act(async () => {
      await result.current.remove();
    });

    expect(result.current.error?.message).toBe("delete boom");
    expect(result.current.status).toBe("error");
  });

  it("falls back to a default message when the write transaction fails without an `error`", async () => {
    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("ready");
    });

    vi.spyOn(IDBDatabase.prototype, "transaction").mockImplementation(() =>
      makeFailingTransaction(undefined)
    );

    await act(async () => {
      await result.current.setValue(5);
    });

    expect(result.current.error?.message).toBe(
      "The IndexedDB transaction failed."
    );
  });

  it('reports supported: false-equivalent "error" status when IndexedDB is unavailable', async () => {
    const original = window.indexedDB;
    Reflect.deleteProperty(window, "indexedDB");

    const { result } = await renderHook(() => useIndexedDB("count", 0));
    await vi.waitFor(() => {
      expect(result.current.status).toBe("error");
    });

    expect(result.current.error).toBeInstanceOf(Error);

    Object.defineProperty(window, "indexedDB", {
      configurable: true,
      value: original,
    });
  });
});
