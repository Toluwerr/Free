import { describe, expect, it } from "vitest";
import { retainStyle } from "../../src/core/styles.js";

function scope() {
  const nodes = new Set<object>();
  const document = {
    nodeType: 9,
    head: { append(node: object) { nodes.add(node); } },
    createElement() {
      const node = { textContent: "", remove() { nodes.delete(node); } };
      return node;
    }
  };
  return { document: document as unknown as Document, nodes };
}

describe("managed stylesheet ownership", () => {
  it("shares a stylesheet in each scope and releases each lease exactly once", () => {
    const first = scope();
    const other = scope();
    const a = retainStyle(first.document, ".test { display: block; }");
    const b = retainStyle(first.document, ".test { display: block; }");
    const c = retainStyle(other.document, ".test { display: block; }");

    expect(first.nodes.size).toBe(1);
    expect(other.nodes.size).toBe(1);
    a();
    a();
    expect(first.nodes.size).toBe(1);
    b();
    b();
    expect(first.nodes.size).toBe(0);
    expect(other.nodes.size).toBe(1);

    const next = retainStyle(first.document, ".test { display: block; }");
    a();
    b();
    expect(first.nodes.size).toBe(1);
    next();
    c();
    expect(first.nodes.size).toBe(0);
    expect(other.nodes.size).toBe(0);
  });
});
