---
"@zap-studio/react-hooks": patch
---

`useAsync` now resets to `{ loading: true }` in the same render where `deps` change. Before, it rendered once more with the new `deps`, the previous run's `data`, and `loading: false`, and on mount it rendered twice.
