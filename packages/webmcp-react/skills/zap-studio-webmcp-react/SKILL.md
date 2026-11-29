---
name: zap-studio-webmcp-react
description: "Use when registering WebMCP tools from React components with @zap-studio/webmcp-react: the useWebMCPTool(tool, deps) hook, its deps array semantics, its error result for unsupported browsers, and SSR safety in Next.js or TanStack Start client components. Also use when a React app wants to expose agent-callable tools through WebMCP and depends on @zap-studio/webmcp-react."
---

# @zap-studio/webmcp-react

One hook, `useWebMCPTool(tool, deps?)`, that registers a WebMCP tool on mount and unregisters it on unmount.

## Quick start

```tsx
import { useWebMCPTool } from "@zap-studio/webmcp-react";

function LikeButton({ postId }: { postId: string }) {
  const { error } = useWebMCPTool(
    {
      name: "posts_like",
      description: "Like a post by ID",
      execute: async () => ({ liked: await likePost(postId) }),
    },
    [postId],
  );
  return <button onClick={() => likePost(postId)}>Like</button>;
}
```

## How it behaves

- Registration runs in an effect, so it only happens in the browser; rendering on the server registers nothing.
- `deps` works like `useEffect`'s: the default `[]` registers once with the first render's `tool`. List the values `tool` closes over to re-register when they change.
- Registration failures (most often an unsupported browser) come back as `error` instead of throwing.

## Pitfalls

- If `execute` closes over props or state, include them in `deps`; otherwise the tool keeps calling the first render's values.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/react.md`: useWebMCPTool, deps and errors
- `references/errors.md`: what makes registration fail
