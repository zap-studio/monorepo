---
"@zap-studio/oxlint": major
---

`anti-slop` is synced with dmmulroy/anti-slop: new `no-array-filter-map`, `no-reduce-accumulator-copy` and `require-readable-spacing` rules. The preset now enables every rule except `require-readable-spacing` (a formatting rule), including `no-runtime-typeof` (allowed in type guards), `no-unknown-parameters`, `no-unknown-returns` and `no-unsafe-dictionary-type`, and turns off three native rules that contradict anti-slop (`typescript/consistent-indexed-object-style`, `unicorn/no-immediate-mutation`, `unicorn/prefer-reflect-apply`). `require-safety-comment-for-type-assertion` now wants the `SAFETY:` comment right before the line with the assertion.
