import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const pkg = JSON.parse(await readFile("package.json", "utf8"));
const root = await import(pkg.name);
const core = await import(`${pkg.name}/core`);

for (const key of ["createElement", "createRoot"]) {
  assert.equal(typeof root[key], "function");
  assert.equal(root[key], core[key]);
}

assert.equal("createMount" in root, false);

for (const [key, entry] of Object.entries(pkg.exports)) {
  if (typeof entry === "string") {
    await access(entry);
    continue;
  }
  await access(entry.types);
  await access(entry.import);
  await import(key === "." ? pkg.name : `${pkg.name}/${key.slice(2)}`);
}

const browser = {};
runInNewContext(await readFile("dist/browser.js", "utf8"), browser);
assert.equal(typeof browser.UI.createElement, "function");
assert.equal(typeof browser.UI.createRoot, "function");
assert.equal("createMount" in browser.UI, false);

const upstream = JSON.parse(await readFile("node_modules/lucide-static/icon-nodes.json", "utf8"));
const { readdir } = await import("node:fs/promises");
const expectedNames = (await readdir("node_modules/lucide-static/icons"))
  .filter(file => file.endsWith(".svg")).map(file => file.slice(0, -4)).sort();
assert.deepEqual([...root.iconNames], expectedNames);
assert.deepEqual(Array.from(browser.UI.iconNames), expectedNames);
assert.ok(Object.keys(upstream).every(name => root.iconNames.includes(name)));
assert.equal(typeof browser.UI.createIcon, "function");
await access("dist/LUCIDE-LICENSE.txt");
