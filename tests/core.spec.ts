import { test, expect } from "@playwright/test";
import { build } from "esbuild";

let bundle: string;

test.beforeAll(async () => {
  const result = await build({
    entryPoints: ["src/core/index.ts"],
    bundle: true,
    format: "iife",
    globalName: "Core",
    write: false
  });
  bundle = result.outputFiles[0]!.text;
});

test.beforeEach(async ({ page }) => {
  await page.goto("about:blank");
  await page.addScriptTag({ content: bundle });
});

test("creates detached elements and applies partial updates", async ({ page }) => {
  const result = await page.evaluate(() => {
    const { createElement } = (globalThis as unknown as { Core: typeof import("../src/core/index.js") }).Core;
    const parent = createElement("section", { text: "Before", attributes: { "data-active": "yes" }, styles: { color: "red" } });
    const child = createElement("button", { text: "Child" });
    const detached = !parent.element.isConnected;
    parent.append(child);
    document.body.append(parent.element);
    parent.update({ text: "After", attributes: { "data-active": null }, styles: { color: null } });
    return [detached, parent.element.textContent, parent.element.hasAttribute("data-active"), parent.element.style.color, child.element.isConnected];
  });
  expect(result).toEqual([true, "AfterChild", false, "", true]);
});

test("transfers ownership, rejects cycles and permits detachment", async ({ page }) => {
  const result = await page.evaluate(() => {
    const { createElement } = (globalThis as unknown as { Core: typeof import("../src/core/index.js") }).Core;
    const first = createElement("div");
    const second = createElement("div");
    const child = createElement("span");
    first.append(child);
    second.append(child);
    let rejected = false;
    try { child.append(second); } catch { rejected = true; }
    first.dispose();
    const survived = !child.disposed && child.element.parentNode === second.element;
    child.detach();
    second.dispose();
    const detached = !child.disposed && !child.element.parentNode;
    child.dispose();
    return [rejected, survived, detached, child.disposed];
  });
  expect(result).toEqual([true, true, true, true]);
});

test("removes listeners and releases owned resources exactly once", async ({ page }) => {
  const result = await page.evaluate(() => {
    const { createElement } = (globalThis as unknown as { Core: typeof import("../src/core/index.js") }).Core;
    const parent = createElement("div");
    const button = createElement("button");
    let clicks = 0;
    const order: string[] = [];
    parent.append(button);
    document.body.append(parent.element);
    const unsubscribe = button.on("click", () => clicks++);
    button.on("click", () => clicks++);
    button.element.click();
    unsubscribe();
    unsubscribe();
    button.element.click();
    parent.addCleanup(() => order.push("parent"));
    button.addCleanup(() => order.push("first"));
    button.addCleanup(() => order.push("second"));
    parent.dispose();
    parent.dispose();
    button.element.click();
    return [clicks, order, parent.disposed, button.disposed, parent.element.isConnected];
  });
  expect(result).toEqual([3, ["second", "first", "parent"], true, true, false]);
});

test("continues cleanup after a resource throws", async ({ page }) => {
  const result = await page.evaluate(() => {
    const { createElement } = (globalThis as unknown as { Core: typeof import("../src/core/index.js") }).Core;
    const root = createElement("div");
    const child = createElement("div");
    root.append(child);
    document.body.append(root.element);
    let released = false;
    root.addCleanup(() => { released = true; });
    child.addCleanup(() => { throw new Error("failure"); });
    let reported = false;
    try { root.dispose(); } catch (error) { reported = error instanceof AggregateError; }
    let rejected = false;
    try { child.update({ text: "Invalid" }); } catch { rejected = true; }
    return [reported, released, root.disposed, child.disposed, root.element.isConnected, rejected];
  });
  expect(result).toEqual([true, true, true, true, false, true]);
});
