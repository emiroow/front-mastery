import { cp, mkdir, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname, join, parse } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const source = join(root, "site");
const output = join(root, "dist");
const rawSite = process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")
  || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "")
  || "http://localhost:4173";
const siteUrl = rawSite.replace(/\/+$/, "");
const buildId = (process.env.VERCEL_GIT_COMMIT_SHA || new Date().toISOString())
  .replace(/[^a-zA-Z0-9_-]/g, "-").slice(0, 48);
const textExtensions = new Set([".html", ".xml", ".txt", ".json", ".webmanifest", ".js", ".css", ".md", ".svg"]);
const entryAssets = ["course.css", "course.js", "pwa.js", "landing.js", "front.js"];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });

const assetMap = new Map();
for (const fileName of entryAssets) {
  const oldPath = join(output, "assets", fileName);
  const content = await readFile(oldPath);
  const digest = createHash("sha256").update(content).digest("hex").slice(0, 12);
  const parsed = parse(fileName);
  const newName = `${parsed.name}.${digest}${parsed.ext}`;
  await rename(oldPath, join(output, "assets", newName));
  assetMap.set(`/assets/${fileName}`, `/assets/${newName}`);
}

async function replaceTokens(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await replaceTokens(path);
      continue;
    }
    if (!textExtensions.has(extname(entry.name))) continue;
    const text = await readFile(path, "utf8");
    let replaced = text.replaceAll("__SITE_URL__", siteUrl).replaceAll("__BUILD_ID__", buildId);
    for (const [from, to] of assetMap) replaced = replaced.replaceAll(from, to);
    if (replaced !== text) await writeFile(path, replaced, "utf8");
  }
}

await replaceTokens(output);
await mkdir(join(output, "_meta"), { recursive: true });
await writeFile(join(output, "_meta", "build.json"), JSON.stringify({
  brand: "Front Mastery", siteUrl, buildId, builtAt: new Date().toISOString(),
  node: process.version, lessons: 110, author: "emiroow"
}, null, 2));
await writeFile(join(output, "_meta", "asset-map.json"), JSON.stringify(Object.fromEntries(assetMap), null, 2));
console.log(`Built Front Mastery at ${output}`);
console.log(`Canonical base: ${siteUrl}`);
