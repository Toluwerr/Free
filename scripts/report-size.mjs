import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { gzipSync, brotliCompressSync } from "node:zlib";

async function collect(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? collect(path) : path;
  }))).flat();
}

const files = (await collect("dist")).sort();
const scripts = files.filter(path => path.endsWith(".js"));
const rows = await Promise.all(scripts.map(async path => {
  const content = await readFile(path);
  return {
    path,
    bytes: content.byteLength,
    gzip: gzipSync(content, { level: 9 }).byteLength,
    brotli: brotliCompressSync(content).byteLength
  };
}));
const standalone = rows.find(row => row.path === join("dist", "browser.js"));
if (!standalone) throw new Error("Standalone distribution is missing");
const esm = rows.filter(row => row !== standalone);
const totals = esm.reduce((sum, row) => ({
  bytes: sum.bytes + row.bytes,
  gzip: sum.gzip + row.gzip,
  brotli: sum.brotli + row.brotli
}), { bytes: 0, gzip: 0, brotli: 0 });
console.table(rows);
console.log(JSON.stringify({ distribution: { standalone, esm: { files: esm.length, ...totals } } }));
