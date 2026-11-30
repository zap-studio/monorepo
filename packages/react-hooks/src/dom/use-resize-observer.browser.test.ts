import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "vitest-browser-react";

import { act, renderHook } from "../../tests/_react.ts";
import { asTestDouble } from "../../tests/_test-double.ts";
import type { UseResizeObserverResult } from "./use-resize-observer.ts";
import { useResizeObserver } from "./use-resize-observer.ts";

class FakeResizeObserver implements ResizeObserver {
  static readonly instances: FakeResizeObserver[] = [];
  readonly callback: ResizeObserverCallback;
  readonly disconnect = vi.fn<() => void>();
  readonly observe = vi.fn<(target: Element) => void>((target: Element) => {
    this.target = target;
  });
  readonly unobserve = vi.fn<(target: Element) => void>();
  target: Element | undefined;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    FakeResizeObserver.instances.push(this);
  }

  trigger(width: number, height: number): void {
    this.callback(
      [
        asTestDouble<ResizeObserverEntry>({
          contentRect: { height, width },
          target: this.target,
        }),
      ],
      this
    );
  }
}

const renderObservedDiv = async () => {
  let latest!: UseResizeObserverResult<HTMLDivElement>;
  const TestComponent = () => {
    latest = useResizeObserver<HTMLDivElement>();
    return createElement("div", { ref: latest.ref });
  };
  const { unmount } = await render(createElement(TestComponent));
  return {
    get current() {
      return latest;
    },
    unmount,
  };
};

afterEach(() => {
  FakeResizeObserver.instances.length = 0;
  vi.unstubAllGlobals();
});

describe("useResizeObserver", () => {
  it("starts with size: undefined", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const div = await renderObservedDiv();

    expect(div.current.size).toBeUndefined();
  });

  it("observes the ref'd element and updates on resize", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const div = await renderObservedDiv();
    const [observer] = FakeResizeObserver.instances;

    expect(observer?.observe).toHaveBeenCalledWith(div.current.ref.current);

    await act(() => {
      observer?.trigger(200, 100);
    });

    expect(div.current.size).toEqual({ height: 100, width: 200 });
  });

  it("ignores an entry for a different target", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const div = await renderObservedDiv();
    const [observer] = FakeResizeObserver.instances;

    await act(() => {
      observer?.callback(
        asTestDouble<ResizeObserverEntry[]>([
          {
            contentRect: { height: 999, width: 999 },
            target: document.createElement("span"),
          },
        ]),
        observer
      );
    });

    expect(div.current.size).toBeUndefined();
  });

  it("does not observe when no element is attached to the ref", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);

    await expect(renderHook(() => useResizeObserver())).resolves.not.toThrow();
    expect(FakeResizeObserver.instances).toHaveLength(0);
  });

  it("does not observe when ResizeObserver is unsupported", async () => {
    vi.stubGlobal("ResizeObserver", undefined);

    await expect(renderObservedDiv()).resolves.not.toThrow();
  });

  it("disconnects the observer on unmount", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    const div = await renderObservedDiv();
    const [observer] = FakeResizeObserver.instances;

    await div.unmount();

    expect(observer?.disconnect).toHaveBeenCalledTimes(1);
  });
});

describe("useResizeObserver ref tracking", () => {
  it("observes an element that only attaches after the first render", async () => {
    vi.stubGlobal("ResizeObserver", FakeResizeObserver);
    FakeResizeObserver.instances.length = 0;

    let latest!: UseResizeObserverResult<HTMLDivElement>;
    const TestComponent = ({ show }: { show: boolean }) => {
      latest = useResizeObserver<HTMLDivElement>();
      return show ? createElement("div", { ref: latest.ref }) : null;
    };
    const { rerender } = await render(
      createElement(TestComponent, { show: false })
    );

    expect(FakeResizeObserver.instances).toHaveLength(0);

    await rerender(createElement(TestComponent, { show: true }));

    expect(FakeResizeObserver.instances).toHaveLength(1);

    await act(() => {
      FakeResizeObserver.instances[0]?.trigger(120, 40);
    });

    expect(latest.size).toEqual({ height: 40, width: 120 });
  });
});
