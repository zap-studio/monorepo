---
"@zap-studio/retry": major
---

Delays and cancellation now use `Promise.withResolvers`, so the minimum runtimes rise to Node.js 22, Chrome/Edge 119, Firefox 121 and Safari 17.4. The API is unchanged. Error classes moved to private modules and are still exported from `@zap-studio/retry/errors`.
