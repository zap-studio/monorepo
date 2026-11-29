---
"@zap-studio/cache": patch
"@zap-studio/env": patch
"@zap-studio/logger": patch
"@zap-studio/monads": patch
"@zap-studio/permit": patch
"@zap-studio/retry": patch
"@zap-studio/store": patch
"@zap-studio/webhooks": patch
"@zap-studio/webmcp": patch
"@zap-studio/react-hooks": patch
---

Internal cleanups from adopting `@zap-studio/oxlint` 3.0: `import type` for type-only imports, `return await`, explicit boolean checks, and `toSorted()` over `sort()`. Functions that return a promise are now `async`, so an error they used to throw synchronously now rejects the returned promise instead; code that awaits them is unaffected.
