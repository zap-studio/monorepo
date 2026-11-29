---
name: zap-studio-webmcp
description: "Use when exposing JavaScript functions as tools to in-browser AI agents through the WebMCP API with @zap-studio/webmcp: defineTool, registerTool and its unregister function, AbortSignal-based unregistration, createToolRegistry for groups of tools, SSR-safe behavior, and WebMCPNotSupportedError handling. Also use when someone mentions WebMCP, document.modelContext or agent-callable tools in a project that depends on @zap-studio/webmcp."
---

# @zap-studio/webmcp

A framework-agnostic, SSR-safe wrapper around the native WebMCP `document.modelContext` API, with a registry for groups of tools.

## Quick start

```ts
import { defineTool, registerTool } from "@zap-studio/webmcp";

const likeTool = defineTool({
  name: "posts_like",
  description: "Like a post by ID",
  execute: async ({ id }: { id: string }) => ({ liked: await likePost(id) }),
});

const unregister = await registerTool(likeTool);
unregister(); // idempotent
```

## How it behaves

- `defineTool` validates the shape and throws a `TypeError` early: `name` is 1–128 letters, digits, `_`, `-` or `.`, and `description` must be non-empty. Agents read both to decide whether to call the tool.
- `registerTool` resolves to a no-op unregister during server rendering, rejects with `WebMCPNotSupportedError` in browsers without WebMCP (experimental, Chrome/Edge only for now), and registers for real otherwise.
- Pass your own `signal` to unregister by aborting it.
- Use `createToolRegistry()` for tools that share a lifecycle, such as all tools a route exposes.

## Pitfalls

- Handle unsupported browsers: check support first or catch `WebMCPNotSupportedError` (see `errors.md`).
- In React, use `@zap-studio/webmcp-react`'s `useWebMCPTool` instead of calling `registerTool` in an effect by hand.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: defineTool, registerTool, unregistering
- `references/registry.md`: createToolRegistry for groups of tools
- `references/errors.md`: support checks and WebMCPNotSupportedError
- `references/react.md`: the React hook package
