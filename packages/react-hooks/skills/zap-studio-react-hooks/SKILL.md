---
name: zap-studio-react-hooks
description: "Use when writing React components that need a browser API or a common state pattern and the project depends on @zap-studio/react-hooks: media queries, viewport and device sensors, element observers (intersection, resize, mutation), click outside, keyboard and gamepad input, camera/mic/screen capture, WebSocket and SSE, PWA install and service workers, timers and async state, local/session storage, IndexedDB, broadcast channels, and render debugging. Check this package before hand-writing a useEffect around a browser API."
---

# @zap-studio/react-hooks

100+ small React hooks, each its own subpath export, all SSR- and hydration-safe.

## Quick start

```tsx
import { useIsMobile, useMediaQuery } from "@zap-studio/react-hooks";
// or the narrowest import: "@zap-studio/react-hooks/sensors/use-is-mobile"

function Nav() {
  const isMobile = useIsMobile(); // true below 768px
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  return isMobile ? (
    <MobileNav dark={prefersDark} />
  ) : (
    <DesktopNav dark={prefersDark} />
  );
}
```

## Conventions

- Every hook is available from the package root and from its own subpath (`@zap-studio/react-hooks/<category>/<hook-name>`); both are the same function.
- Browser-only values get a safe, deterministic default during server rendering, so first client render matches the server.
- Hooks wrapping APIs that may be missing report `supported: false` (or equivalent) instead of throwing.
- `Experimental` in a name means the browser API is experimental (MDN badge); `Unstable` means the hook reads React internals and can break on a React upgrade.

## How to find a hook

Pick the category page in `references/` and search it: each lists every hook with an example and browser support notes. Prefer an existing hook over a hand-written `useEffect`: these handle cleanup and SSR guards already.

## Reference pages

The full documentation for this package is bundled next to this file in `references/`. Read the page that matches the task instead of guessing an API; the list below says what each one covers.

- `references/getting-started.md`: install and imports
- `references/sensors.md`: viewport, color scheme, network, device and permission state
- `references/dom.md`: element observers and browser chrome (fullscreen, favicon, scripts)
- `references/input.md`: keyboard, hotkeys, gamepad, idle, pointer lock, user activation
- `references/media.md`: camera, microphone, screen capture, recording, speech
- `references/navigation.md`: popstate and the Navigation API
- `references/network.md`: WebSocket, Server-Sent Events, WebTransport
- `references/pwa.md`: install prompt, service worker, badging
- `references/commerce.md`: Payment Request API
- `references/lifecycle.md`: mount/unmount, timers, async state, scheduling
- `references/state.md`: toggles, counters, storage, IndexedDB, broadcast channels, undo/redo
- `references/debug.md`: render counts, why-did-you-update, Fiber inspection
