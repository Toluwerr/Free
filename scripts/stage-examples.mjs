import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

const hostedScript = '<script src="https://toluwerr.github.io/Oranges/latest/oranges.js"></script>';

export async function stageExamples(build, archive) {
  const source = join(build, "examples");
  const hosted = join(archive, "examples");
  const offline = join(archive, "offline");
  const script = await readFile(join(build, "dist", "browser.js"), "utf8");
  const license = await readFile(join(build, "dist", "LUCIDE-LICENSE.txt"), "utf8");
  if (/<\/script/i.test(script) || /<\/script/i.test(license)) throw new Error("Unsafe inline script content");
  await rm(hosted, { recursive: true, force: true });
  await rm(offline, { recursive: true, force: true });
  await mkdir(hosted, { recursive: true });
  await mkdir(offline, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith(".html")) continue;
    const path = join(source, entry.name);
    const html = await readFile(path, "utf8");
    if (html.split(hostedScript).length !== 2) throw new Error("Example must contain one hosted script: " + entry.name);
    await cp(path, join(hosted, entry.name));
    const embedded = '<script type="text/plain" id="lucide-license">' + license + '</script>\n  <script>' + script + '</script>';
    await writeFile(join(offline, entry.name), html.replace(hostedScript, () => embedded));
  }
}
