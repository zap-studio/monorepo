import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { useFileDrop } from "./use-file-drop.ts";

const TestComponent = () => {
  const { isOver, ref } = useFileDrop<HTMLDivElement>(() => {});
  return createElement("div", { ref }, isOver ? "true" : "false");
};

describe("useFileDrop", () => {
  it("renders false on the server, before any drag event can fire", () => {
    const output = renderToString(createElement(TestComponent));

    expect(output).toBe("<div>false</div>");
  });
});
