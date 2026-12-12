import { readFile, readdir } from "node:fs/promises";
import { resolve, join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

const [siteDirectory, pageUrl] = process.argv.slice(2);
if (!siteDirectory || !pageUrl) throw new Error("Provide staged site and deployed URL");
const site = resolve(siteDirectory);
const base = new URL(pageUrl.endsWith("/") ? pageUrl : pageUrl + "/");
if (base.protocol !== "https:") throw new Error("Deployment must use HTTPS");
const metadata = await readFile(join(site, "version.json"));
const { version } = JSON.parse(metadata.toString("utf8"));

async function scripts(directory, prefix = "") {
  const paths = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isDirectory()) paths.push(...await scripts(join(directory, entry.name), name + "/"));
    else if (entry.isFile() && entry.name.endsWith(".js")) paths.push(name);
  }
  return paths.sort();
}

const pinned = "versions/" + version;
const entries = await scripts(join(site, pinned));
if (!entries.includes("oranges.js") || !entries.includes("index.js")) throw new Error("Missing distribution entry points");
const paths = ["version.json", ...entries.flatMap(path => [pinned + "/" + path, "latest/" + path])];

async function verify(path) {
  const expected = await readFile(join(site, path));
  const url = new URL(path, base);
  url.searchParams.set("verify", process.env.GITHUB_SHA ?? version);
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(path + ": HTTP " + response.status);
  const type = response.headers.get("content-type") ?? "";
  if (path.endsWith(".js") && !/^(?:text|application)\/(?:javascript|ecmascript)(?:;|$)/i.test(type)) {
    throw new Error(path + ": unexpected JavaScript MIME type " + type);
  }
  const received = Buffer.from(await response.arrayBuffer());
  if (!received.equals(expected)) throw new Error(path + ": deployed bytes differ");
}

for (let attempt = 1; attempt <= 6; attempt++) {
  try {
    for (let i = 0; i < paths.length; i += 6) {
      await Promise.all(paths.slice(i, i + 6).map(verify));
    }
    process.stdout.write("Verified " + paths.length + " hosted files for " + version + "\n");
    break;
  } catch (error) {
    if (attempt === 6) throw error;
    process.stderr.write("Deployment check " + attempt + ": " + error.message + "\n");
    await delay(5000);
  }
}
