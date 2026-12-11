import { rm, copyFile } from "node:fs/promises";
import { build } from "esbuild";

const modules = ["core", "theme", "layout", "motion", "interaction", "components"];
const entryPoints = ["src/index.ts", ...modules.map(name => `src/${name}/index.ts`)];
const options = {
  bundle: true,
  platform: "browser",
  target: "es2022",
  legalComments: "none",
  minifyWhitespace: true
};

await rm("dist", { recursive: true, force: true });
await build({
  ...options,
  entryPoints,
  outbase: "src",
  outdir: "dist",
  format: "esm",
  splitting: true,
  chunkNames: "chunks/[name]-[hash]"
});
await build({
  ...options,
  entryPoints: ["src/index.ts"],
  outfile: "dist/browser.js",
  format: "iife",
  globalName: "UI",
  minify: true
});

await copyFile("node_modules/lucide-static/LICENSE", "dist/LUCIDE-LICENSE.txt");
