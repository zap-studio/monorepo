import { afterEach, describe, expect, it } from "vitest";

import { renderHook } from "../../tests/_react.ts";
import { useFavicon } from "./use-favicon.ts";

const FAVICON_SELECTOR = "link[rel~='icon']";
const ORIGINAL_FAVICON = "/original.svg";
const UPDATED_FAVICON = "/updated.svg";

afterEach(() => {
  // oxlint-disable-next-line testing-library/no-node-access -- a <link rel="icon"> lives in <head>, has no ARIA role, and never renders visible content, so no Testing Library query can reach it.
  for (const link of document.querySelectorAll(FAVICON_SELECTOR)) {
    link.remove();
  }
});

describe("useFavicon", () => {
  it('creates a <link rel="icon"> when none exists', async () => {
    await renderHook(() => {
      useFavicon("/favicon.svg");
    });

    // oxlint-disable-next-line testing-library/no-node-access -- same reason as the afterEach above: a <link rel="icon"> has no ARIA role.
    const link = document.querySelector<HTMLLinkElement>(FAVICON_SELECTOR);
    expect(link?.href).toContain("/favicon.svg");
  });

  it('reuses an existing <link rel="icon">', async () => {
    const existing = document.createElement("link");
    existing.rel = "icon";
    existing.href = ORIGINAL_FAVICON;
    document.head.append(existing);

    await renderHook(() => {
      useFavicon(UPDATED_FAVICON);
    });

    // oxlint-disable-next-line testing-library/no-node-access -- same reason as the afterEach above: a <link rel="icon"> has no ARIA role.
    expect(document.querySelectorAll(FAVICON_SELECTOR)).toHaveLength(1);
    expect(existing.href).toContain(UPDATED_FAVICON);
  });

  it("updates the href when it changes", async () => {
    const { rerender } = await renderHook(
      ({ href }: { href: string }) => {
        useFavicon(href);
      },
      {
        initialProps: { href: "/a.svg" },
      },
    );

    await rerender({ href: "/b.svg" });

    // oxlint-disable-next-line testing-library/no-node-access -- same reason as the afterEach above: a <link rel="icon"> has no ARIA role.
    const link = document.querySelector<HTMLLinkElement>(FAVICON_SELECTOR);
    expect(link?.href).toContain("/b.svg");
  });

  it("restores the previous href on unmount", async () => {
    const existing = document.createElement("link");
    existing.rel = "icon";
    existing.href = ORIGINAL_FAVICON;
    document.head.append(existing);

    const { unmount } = await renderHook(() => {
      useFavicon(UPDATED_FAVICON);
    });
    await unmount();

    expect(existing.href).toContain(ORIGINAL_FAVICON);
  });
});
