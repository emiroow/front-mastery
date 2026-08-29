import { readFile, readdir, stat, mkdir, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { extname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const targetName = process.argv[2] || "site";
const target = join(root, targetName);
const errors = [];
const warnings = [];
const stats = { html: 0, js: 0, css: 0, lessons: 0, tracks: 0, links: 0, ids: 0, indexable: 0 };
const files = [];

async function walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await walk(path);
    else files.push(path);
  }
}
await walk(target);

function record(condition, message) {
  if (!condition) errors.push(message);
}
function stripQuery(value) {
  return value.split("#")[0].split("?")[0];
}
function extractAttribute(tag, name) {
  const match = tag.match(new RegExp(`(?:\\s|^)${name}\\s*=\\s*["']([^"']*)["']`, "i"));
  return match?.[1] ?? null;
}
function actualTags(html) {
  return [...html.matchAll(/<[a-z][^>]*>/gi)].map(match => match[0]);
}
function actualIds(html) {
  const ids = [];
  for (const tag of actualTags(html)) {
    const id = extractAttribute(tag, "id");
    if (id !== null) ids.push(id);
  }
  return ids;
}
function actualReferences(html) {
  const refs = [];
  for (const tag of html.matchAll(/<(?:a|area|link|script|img|source|video|audio|iframe|form)\b[^>]*>/gi)) {
    for (const attr of ["href", "src", "action", "poster"]) {
      const value = extractAttribute(tag[0], attr);
      if (value) refs.push(value);
    }
    const srcset = extractAttribute(tag[0], "srcset");
    if (srcset) {
      for (const candidate of srcset.split(",")) {
        const url = candidate.trim().split(/\s+/)[0];
        if (url) refs.push(url);
      }
    }
  }
  return refs;
}

async function existsWebPath(input) {
  let clean = stripQuery(input);
  if (!clean || clean.startsWith("#") || clean.startsWith("mailto:") || clean.startsWith("tel:") || clean.startsWith("data:") || clean.startsWith("javascript:")) return true;
  if (clean.startsWith("__SITE_URL__")) clean = clean.slice("__SITE_URL__".length) || "/";
  if (/^https?:\/\//i.test(clean)) return true;
  const rel = clean.replace(/^\//, "");
  const candidates = [];
  if (clean.endsWith("/")) candidates.push(join(target, rel, "index.html"));
  else {
    candidates.push(join(target, rel));
    if (!extname(rel)) candidates.push(join(target, `${rel}.html`), join(target, rel, "index.html"));
  }
  for (const path of candidates) {
    try { if ((await stat(path)).isFile()) return true; } catch {}
  }
  return false;
}

const canonicalSeen = new Map();
for (const file of files) {
  const rel = relative(target, file).replaceAll("\\", "/");
  if (extname(file) === ".html") {
    stats.html += 1;
    const html = await readFile(file, "utf8");
    const htmlTag = html.match(/<html\b[^>]*>/i)?.[0] || "";
    const pageLang = extractAttribute(htmlTag, "lang");
    const pageDir = extractAttribute(htmlTag, "dir");
    record((pageLang === "fa" && pageDir === "rtl") || (pageLang === "en" && pageDir === "ltr"), `${rel}: valid lang/dir pair missing`);
    record(!/React Mastery|React Recovery/.test(html), `${rel}: legacy brand remains`);

    const isOfflineExport = rel.startsWith("downloads/");
    const ids = actualIds(html);
    stats.ids += ids.length;
    const duplicates = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
    if (duplicates.length && !isOfflineExport) errors.push(`${rel}: duplicate ids ${duplicates.join(", ")}`);

    const robotsTag = actualTags(html).find(tag => /<meta\b/i.test(tag) && extractAttribute(tag, "name")?.toLowerCase() === "robots");
    const robots = robotsTag ? extractAttribute(robotsTag, "content") || "" : "";
    const indexable = !/noindex/i.test(robots) && !["404.html", "offline.html"].includes(rel);
    if (indexable) {
      stats.indexable += 1;
      const h1Count = (html.match(/<h1\b/gi) || []).length;
      record(h1Count === 1, `${rel}: indexable page must have exactly one h1, found ${h1Count}`);
      const canonicalTag = actualTags(html).find(tag => /<link\b/i.test(tag) && (extractAttribute(tag, "rel") || "").split(/\s+/).includes("canonical"));
      const canonical = canonicalTag ? extractAttribute(canonicalTag, "href") : null;
      record(Boolean(canonical), `${rel}: canonical missing`);
      if (canonical) {
        if (canonicalSeen.has(canonical)) errors.push(`${rel}: duplicate canonical also used by ${canonicalSeen.get(canonical)}`);
        else canonicalSeen.set(canonical, rel);
      }
    }

    for (const script of [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)]) {
      try { JSON.parse(script[1]); }
      catch (error) { errors.push(`${rel}: invalid JSON-LD: ${error.message}`); }
    }

    for (const ref of actualReferences(html)) {
      stats.links += 1;
      if (!(await existsWebPath(ref))) errors.push(`${rel}: broken internal reference ${ref}`);
    }

    for (const tag of html.matchAll(/<img\b[^>]*>/gi)) {
      if (extractAttribute(tag[0], "alt") === null) errors.push(`${rel}: img without alt`);
    }

    if (html.includes('id="settings-dialog"')) {
      record(html.includes('class="settings-body"'), `${rel}: settings body missing`);
      record(html.includes('id="settings-close"'), `${rel}: settings close control missing`);
    }
    if (targetName === "dist") record(!html.includes("__SITE_URL__") && !html.includes("__BUILD_ID__"), `${rel}: unresolved build token`);
  } else if (extname(file) === ".js") {
    stats.js += 1;
    const check = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
    if (check.status !== 0) errors.push(`${rel}: JavaScript syntax error: ${check.stderr.trim()}`);
    if (targetName === "dist") {
      const text = await readFile(file, "utf8");
      record(!text.includes("__BUILD_ID__") && !text.includes("__SITE_URL__"), `${rel}: unresolved build token`);
    }
  } else if (extname(file) === ".css") stats.css += 1;
}

const map = JSON.parse(await readFile(join(root, "content", "course-map.json"), "utf8"));
stats.lessons = map.lessons.length;
stats.tracks = Object.keys(map.tracks).length;
record(map.brand === "Front Mastery", "course-map: wrong brand");
record(map.author === "emiroow", "course-map: wrong author");
record(new Set(map.lessons.map(item => item.slug)).size === map.lessons.length, "course-map: duplicate lesson slug");
record(files.filter(file => /^learn[\\/][^\\/]+[\\/]index\.html$/.test(relative(target, file))).length === map.lessons.length, `lesson page count does not match map (${map.lessons.length})`);
record(files.filter(file => /^tracks[\\/][^\\/]+[\\/]index\.html$/.test(relative(target, file))).length === Object.keys(map.tracks).length, "track page count does not match map");

const search = JSON.parse(await readFile(join(target, "assets", "search-index.json"), "utf8"));
record(search.length === map.lessons.length, "search index count mismatch");
const manifest = JSON.parse(await readFile(join(target, "manifest.webmanifest"), "utf8"));
record(manifest.short_name === "Front Mastery", "manifest not rebranded");
const sitemap = await readFile(join(target, "sitemap.xml"), "utf8");
record((sitemap.match(/<url>/g) || []).length === 2 * (map.lessons.length + Object.keys(map.tracks).length) + 3, "sitemap URL count mismatch");
record(files.some(file => relative(target, file).replaceAll("\\", "/") === "icons/front-mastery.svg"), "brand logo missing");
record(files.some(file => relative(target, file).replaceAll("\\", "/") === "sw.js"), "service worker missing");
if (targetName === "dist") record(files.some(file => relative(target, file).replaceAll("\\", "/") === "_meta/build.json"), "build metadata missing");

const report = { ok: errors.length === 0, target: targetName, generatedAt: new Date().toISOString(), stats, errors, warnings };
await mkdir(join(root, "qa"), { recursive: true });
await writeFile(join(root, "qa", `validation-${targetName}.json`), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);
