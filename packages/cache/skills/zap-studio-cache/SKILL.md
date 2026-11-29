---
name: zap-studio-cache
description: "Use when writing or reviewing code that caches values in memory with @zap-studio/cache: createCache with a capacity, eviction policies (lru, lfu, mru, mfu, fifo or a custom EvictionPolicy), TTL expiry, peek, onEvict and iteration. Also use when someone asks for an LRU/LFU cache, a bounded Map, memoizing expensive lookups with expiry, or replacing a hand-rolled cache in a project that depends on @zap-studio/cache."
---

# @zap-studio/cache

A zero-dependency, in-memory key-value cache with a capacity limit, pluggable eviction policies and optional, lazy TTL.

## Quick start

```ts
import { createCache } from "@zap-studio/cache";
import { lfu } from "@zap-studio/cache/lfu";

const cache = createCache<string, User>(500, { policy: lfu(), ttl: 60_000 });
cache.set("user:1", user);
cache.get("user:1"); // User | undefined
```

## How it behaves

- `capacity` must be a positive integer; `createCache` throws a `RangeError` otherwise.
- The default policy is `lru()`. Policies are separate subpath imports (`@zap-studio/cache/fifo`, `/lfu`, `/mru`, `/mfu`, `/lru`), so unused ones aren't bundled.
- Only an insert that grows past `capacity` evicts; updating an existing key never does.
- TTL is lazy: there's no background timer. Expiry is checked when an entry is touched (`get`, `has`, `peek`), and iteration skips expired entries.
- `peek(key)` reads without telling the policy, so it never changes LRU/LFU order. Use it for diagnostics or "look before you touch" checks.
- `onEvict(key, value)` fires for automatic removals (capacity eviction, TTL expiry), never for an explicit `delete`, which makes it the place to release resources an entry holds.

## Pitfalls

- Don't reach for `peek` to "read a value" in normal code paths: it skips the policy, so hot entries can still be evicted.
- A custom policy must implement all five `EvictionPolicy` hooks and keep its own ordering state private; see `custom-policies.md`.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: install and first cache
- `references/capacity-and-eviction.md`: capacity rules and when eviction happens
- `references/eviction-policies.md`: lru, lfu, mru, mfu and fifo, and how to pick one
- `references/custom-policies.md`: writing your own EvictionPolicy
- `references/ttl.md`: default and per-entry TTL, lazy expiry
- `references/peek.md`: reading without affecting the policy
- `references/on-evict.md`: the eviction callback
- `references/iteration.md`: keys, values, entries and iteration order
