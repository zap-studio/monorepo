---
name: zap-studio-store
description: "Use when managing shared state with @zap-studio/store: createStore with actions, the updater-only set, getState vs get, subscribe, derive for cached computed values, and the built-in persist option. Also use when someone wants a small framework-agnostic state container, a Zustand-like store, or computed state in a project that depends on @zap-studio/store; for React components pair it with @zap-studio/store-react."
---

# @zap-studio/store

A small, framework-agnostic state container with auto-tracked derived values and built-in persistence.

## Quick start

```ts
import { createStore, derive } from "@zap-studio/store";

const counter = createStore({ count: 0 }, (set, get) => ({
  increment: () => set((s) => ({ count: s.count + 1 })),
}));

counter.get().increment();
const isEven = derive([counter], (s) => s.count % 2 === 0);
isEven.get(); // false
```

## How it behaves

- `getState()` returns state only; `get()` returns state merged with actions.
- The actions factory runs once, at creation; actions are stable.
- `set` only takes an updater function, and shallow-merges its result.
- `subscribe(listener)` returns a plain unsubscribe function.
- `derive(deps, fn)` caches its result and only changes reference when the value changes.
- Persist with a third argument: `{ persist: { key, storage: localStorage } }`.

## Pitfalls

- Don't pass a plain object to `set`; use `set((s) => ({ ... }))`.
- Build composite values with `derive` instead of returning new objects from a selector; that keeps references stable for subscribers.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: create, actions, read, subscribe, derive, persist
- `references/set.md`: the updater-only set and merging
- `references/derive.md`: computed values and dependency tracking
- `references/persist.md`: what persist saves and loads
- `references/react.md`: using a store from React with @zap-studio/store-react
