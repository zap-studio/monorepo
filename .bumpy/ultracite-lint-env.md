---
"@zap-studio/env": patch
---

Internal cleanups for the ultracite lint rules: `createEnvironment` is typed by an overload instead of a type assertion, and each error class lives in its own private module, re-exported from `@zap-studio/env/errors` unchanged.
