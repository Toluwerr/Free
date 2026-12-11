import { readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const source = resolve("node_modules/lucide-static");
const names = (await readdir(resolve(source, "icons")))
  .filter(file => file.endsWith(".svg"))
  .map(file => file.slice(0, -4))
  .sort();
const canonical = JSON.parse(await readFile(resolve(source, "icon-nodes.json"), "utf8"));
const catalog = new Set(names);

for (const name of Object.keys(canonical)) {
  if (!catalog.has(name)) throw new Error(`Missing canonical icon: ${name}`);
}

const bodies = new Map();
const entries = [];
for (const name of names) {
  const raw = await readFile(resolve(source, "icons", name + ".svg"), "utf8");
  const svg = raw.replace(/<!--[\s\S]*?-->/g, "").match(/<svg\b[^>]*>([\s\S]*?)<\/svg>/);
  if (!svg) throw new Error(`Invalid SVG: ${name}`);
  const body = svg[1].trim().replace(/>\s+</g, "><");
  if (!body) throw new Error(`Empty SVG: ${name}`);
  if (!bodies.has(body)) bodies.set(body, bodies.size);
  entries.push([name, bodies.get(body)]);
}

const union = names.map(name => JSON.stringify(name)).join(" | ");
const values = [...bodies.keys()].map(body => JSON.stringify(body)).join(",\n");
const indices = entries.map(([name, index]) => `  ${JSON.stringify(name)}: ${index}`).join(",\n");
const output = [
  `export type IconName = ${union};`,
  `const bodies: readonly string[] = [\n${values}\n];`,
  `const indices: Readonly<Record<IconName, number>> = Object.freeze({\n${indices}\n});`,
  "export const iconNames = Object.freeze(Object.keys(indices) as IconName[]);",
  "export function getIconBody(name: IconName): string {",
  '  if (!Object.hasOwn(indices, name)) throw new RangeError("Unknown icon: " + name);',
  "  return bodies[indices[name]]!;",
  "}",
  ""
].join("\n");

await writeFile("src/components/content/generated-icons.ts", output);
process.stdout.write(`Generated ${names.length} names from ${Object.keys(canonical).length} canonical icons\n`);
