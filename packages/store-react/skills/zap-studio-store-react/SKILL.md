---
name: zap-studio-store-react
description: "Use when reading a @zap-studio/store store or derive value inside React components with @zap-studio/store-react: the useStore(store, selector) hook, selector equality, and building composite values with derive instead of shallow comparisons. Also use when a React component re-renders too often from store state in a project that depends on @zap-studio/store-react."
---

# @zap-studio/store-react

One hook, `useStore(store, selector?)`, that subscribes a component to a `createStore` or `derive` instance from `@zap-studio/store`.

## Quick start

```tsx
import { createStore } from "@zap-studio/store";
import { useStore } from "@zap-studio/store-react";

const counter = createStore({ count: 0 }, (set) => ({
  increment: () => set((s) => ({ count: s.count + 1 })),
}));

function Counter() {
  const count = useStore(counter, (s) => s.count);
  return <button onClick={() => counter.get().increment()}>{count}</button>;
}
```

## How it behaves

- Without a selector the component re-renders on every change to the store; that's safe because `get()` keeps the same reference until state changes.
- With a selector it re-renders only when the selected value changes, compared with `Object.is`.
- Selecting an action (`(s) => s.increment`) is fine: actions are created once.

## Pitfalls

- A selector has to return the same reference while the selected value hasn't changed. One that builds a new object or array on every call triggers React's uncached-snapshot warning and can loop forever, even when the store never changes. Build that value with `derive` and pass the derived store to `useStore` instead.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/react.md`: useStore, selectors and derive
