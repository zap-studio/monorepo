---
"@zap-studio/webmcp-react": patch
---

`useWebMCPTool` now clears `error` in the same render where `deps` change. Before, it rendered once more with the new `deps` and the previous registration's `error`.
