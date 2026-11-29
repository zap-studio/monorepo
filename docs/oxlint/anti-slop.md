# Anti-Slop Plugin

`anti-slop` ships inside `@zap-studio/oxlint`, not wrapped from an upstream ESLint plugin. It's opt-in: `base` doesn't include it. It catches patterns that lose type evidence or swap a real implementation for something that only looks like one.

## Usage

The plugin is bundled, so there's nothing extra to install. Add the `anti-slop` preset to `extends`:

```ts
import { defineConfig } from "oxlint";
import { antiSlop, base } from "@zap-studio/oxlint";

export default defineConfig({
  extends: [base, antiSlop],
});
```

The preset enables every rule below except `require-readable-spacing`, a formatting rule about blank lines between statements. It also turns off three native rules that contradict anti-slop's (`typescript/consistent-indexed-object-style`, `unicorn/no-immediate-mutation`, `unicorn/prefer-reflect-apply`). In test files it turns off `no-runtime-typeof`, `no-unknown-parameters`, `no-unknown-returns` and `no-unsafe-dictionary-type`, since test doubles stand in for external values on purpose. To turn on `require-readable-spacing`, or to build your own rule set, register the plugin itself, exported as `@zap-studio/oxlint/anti-slop-plugin`. The rules are synced from [dmmulroy/anti-slop](https://github.com/dmmulroy/anti-slop).

## Rules

| Rule                                        | Catches                                                                                    |
| ------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `no-array-filter-map` | Adjacent `filter`/`map` passes over an array, instead of a single transformation or lazy iterator helpers |
| `no-chained-type-assertions`                | Nested type assertions, while still permitting chains made only of const assertions        |
| `no-conditional-empty-object-spread`        | Conditional empty-object spreads that change omission semantics                            |
| `no-known-value-widening`                   | Syntactic cases where a known value is explicitly widened and loses evidence               |
| `no-module-mocking`                         | Test-framework module mocking, in favor of real dependency seams                           |
| `no-object-parameters`                      | The broad `object` type on function inputs, including local aliases to it                  |
| `no-reduce-accumulator-copy` | Reducers that copy their growing accumulator with `Object.assign`, `Array.from` or array copy methods |
| `no-reflect-apply`                          | `Reflect.apply`, which bypasses ordinary typed function calls                              |
| `no-reflect-get`                            | `Reflect.get`, which bypasses ordinary property access and useful type evidence            |
| `no-runtime-typeof` | Runtime `typeof` checks, where external values should be decoded into real types at their I/O boundary (the preset allows them inside type guards) |
| `no-shape-in-symbol-names`                  | The case-insensitive substring "shape" in any JS/TS symbol name                            |
| `no-unknown-parameters`                     | Unknown-typed inputs, except explicitly named error-cause enrichment                       |
| `no-unknown-returns`                        | Function contracts that return `unknown` instead of a parsed domain type                   |
| `no-unknown-type-aliases`                   | Named aliases that merely conceal TypeScript's `unknown` top type                          |
| `no-unsafe-dictionary-type`                 | Object-dictionary contracts whose direct value type is an unsafe escape hatch              |
| `no-widen-then-assert`                      | Immutable local bindings that erase a known type, later asserted back to a narrower type   |
| `require-readable-spacing` | Missing blank lines between declarations and logical statement groups (off in the preset) |
| `require-safety-comment-for-type-assertion` | Non-const type assertions missing a comment stating the invariant TypeScript can't express |

## License

`anti-slop` ships under its own MIT license, bundled at [`src/anti-slop-plugin/LICENSE`](https://github.com/zap-studio/monorepo/blob/main/packages/oxlint/src/anti-slop-plugin/LICENSE) inside the package.
