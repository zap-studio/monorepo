import { describe, expect, it, vi } from "vitest";

import { createStore } from "./store.ts";
import type { StorageLike } from "./types.ts";

describe("createStore get/getState", () => {
  it("returns state only from getState", () => {
    const store = createStore({ count: 0 });

    expect(store.getState()).toStrictEqual({ count: 0 });
  });

  it("returns state and actions merged from get", () => {
    const store = createStore({ count: 0 }, (set) => ({
      increment: () => {
        set((s) => ({ count: s.count + 1 }));
      },
    }));

    const snapshot = store.get();

    expect(snapshot.count).toBe(0);
    expect(snapshot.increment).toBeTypeOf("function");
  });

  it("returns an empty actions object when actionsFactory is omitted", () => {
    const store = createStore({ count: 0 });

    expect(store.get()).toStrictEqual({ count: 0 });
  });

  it("returns the same reference from get() across calls when nothing changed", () => {
    const store = createStore({ count: 0 }, (set) => ({
      increment: () => {
        set((s) => ({ count: s.count + 1 }));
      },
    }));

    expect(store.get()).toBe(store.get());
  });

  it("returns a new reference from get() after a real change", () => {
    const store = createStore({ count: 0 }, (set) => ({
      increment: () => {
        set((s) => ({ count: s.count + 1 }));
      },
    }));

    const before = store.get();
    before.increment();
    const after = store.get();

    expect(after).not.toBe(before);
    expect(after.count).toBe(1);
  });
});

describe("createStore set", () => {
  it("shallow-merges the updater's return value into state", () => {
    const store = createStore({ count: 0, name: "a" }, (set) => ({
      increment: () => {
        set((s) => ({ count: s.count + 1 }));
      },
    }));

    store.get().increment();

    expect(store.getState()).toStrictEqual({ count: 1, name: "a" });
  });

  it("passes the previous state to the updater", () => {
    const store = createStore({ count: 5 }, (set) => ({
      increment: () => {
        set((s) => ({ count: s.count + 1 }));
      },
    }));

    store.get().increment();
    store.get().increment();

    expect(store.getState()).toStrictEqual({ count: 7 });
  });
});

describe("createStore subscribe", () => {
  it("notifies subscribers with state and actions merged on every set", () => {
    const store = createStore({ count: 0 }, (set) => ({
      increment: () => {
        set((s) => ({ count: s.count + 1 }));
      },
    }));
    const listener =
      vi.fn<(state: { count: number; increment: () => void }) => void>();

    store.subscribe(listener);
    store.get().increment();

    expect(listener).toHaveBeenCalledOnce();
    expect(listener.mock.lastCall?.[0].count).toBe(1);
    expect(listener.mock.lastCall?.[0].increment).toBeTypeOf("function");
  });

  it("stops notifying after unsubscribe", () => {
    const store = createStore({ count: 0 }, (set) => ({
      increment: () => {
        set((s) => ({ count: s.count + 1 }));
      },
    }));
    const listener =
      vi.fn<(state: { count: number; increment: () => void }) => void>();

    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.get().increment();

    expect(listener).not.toHaveBeenCalled();
  });
});

const memoryStorage = (): StorageLike => {
  const data = new Map<string, string>();
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
};

const PERSIST_KEY = "counter";
const DEFAULT_STORAGE_KEY = "counter-default-storage";

describe("createStore persist", () => {
  it("hydrates initial state from storage when a persisted value exists", () => {
    const storage = memoryStorage();
    storage.setItem(PERSIST_KEY, JSON.stringify({ count: 42 }));

    const store = createStore({ count: 0 }, undefined, {
      persist: { key: PERSIST_KEY, storage },
    });

    expect(store.getState()).toStrictEqual({ count: 42 });
  });

  it("uses localStorage when storage is omitted", () => {
    localStorage.setItem(DEFAULT_STORAGE_KEY, JSON.stringify({ count: 42 }));

    const store = createStore({ count: 0 }, undefined, {
      persist: { key: DEFAULT_STORAGE_KEY },
    });

    expect(store.getState()).toStrictEqual({ count: 42 });
    localStorage.removeItem(DEFAULT_STORAGE_KEY);
  });

  it("falls back to initialState when storage has nothing for the key", () => {
    const storage = memoryStorage();

    const store = createStore({ count: 0 }, undefined, {
      persist: { key: PERSIST_KEY, storage },
    });

    expect(store.getState()).toStrictEqual({ count: 0 });
  });

  it("falls back to initialState when the persisted value is corrupt JSON", () => {
    const storage = memoryStorage();
    storage.setItem(PERSIST_KEY, "not json");

    const store = createStore({ count: 0 }, undefined, {
      persist: { key: PERSIST_KEY, storage },
    });

    expect(store.getState()).toStrictEqual({ count: 0 });
  });

  it("falls back to initialState when the persisted value is not an object", () => {
    const storage = memoryStorage();
    storage.setItem(PERSIST_KEY, "42");

    const store = createStore({ count: 0 }, undefined, {
      persist: { key: PERSIST_KEY, storage },
    });

    expect(store.getState()).toStrictEqual({ count: 0 });
  });

  it("writes plain state, not actions, back to storage on every set", () => {
    const storage = memoryStorage();
    const store = createStore(
      { count: 0 },
      (set) => ({
        increment: () => {
          set((s) => ({ count: s.count + 1 }));
        },
      }),
      { persist: { key: PERSIST_KEY, storage } }
    );

    store.get().increment();

    expect(JSON.parse(storage.getItem(PERSIST_KEY) ?? "null")).toStrictEqual({
      count: 1,
    });
  });

  it("persists the latest state when a subscriber calls set again synchronously", () => {
    const storage = memoryStorage();
    const store = createStore(
      { count: 0 },
      (set) => ({
        bump: () => {
          set((s) => ({ count: s.count + 1 }));
        },
      }),
      { persist: { key: PERSIST_KEY, storage } }
    );

    // Re-entrant: this listener fires from inside the first bump()'s own set()
    // call, and calls bump() again before that outer set() call has returned.
    store.subscribe((state) => {
      if (state.count === 1) {
        state.bump();
      }
    });

    store.get().bump();

    expect(store.getState()).toStrictEqual({ count: 2 });
    expect(JSON.parse(storage.getItem(PERSIST_KEY) ?? "null")).toStrictEqual({
      count: 2,
    });
  });
});

describe("createStore actions", () => {
  it("binds actions once at creation, not per get() call", () => {
    const store = createStore({ count: 0 }, (set) => ({
      increment: () => {
        set((s) => ({ count: s.count + 1 }));
      },
    }));

    expect(store.get().increment).toBe(store.get().increment);
  });

  it("lets an action read the current state through get", () => {
    const store = createStore({ count: 5 }, (set, get) => ({
      double: () => {
        set(() => ({ count: get().count * 2 }));
      },
    }));

    store.get().double();

    expect(store.getState()).toStrictEqual({ count: 10 });
  });
});
