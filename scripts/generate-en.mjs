import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const site = join(root, "site");
const map = JSON.parse(await readFile(join(root, "content", "course-map.json"), "utf8"));
const enRoot = join(site, "en");

const trackNames = {
  roadmap:"Roadmap", html:"HTML", css:"CSS", tailwind:"Tailwind CSS", javascript:"JavaScript",
  typescript:"TypeScript", react:"React", nextjs:"Next.js", engineering:"Frontend Engineering",
  seo:"SEO", pwa:"PWA", career:"Career", interview:"Interview", resources:"Resources"
};
const trackDescriptions = {
  roadmap:"Use the curriculum intentionally, choose a path, set checkpoints, and measure mastery instead of counting hours.",
  html:"Build semantic, accessible, indexable documents with production-grade forms, media, metadata, and browser behavior.",
  css:"Master cascade, layout, responsive design, design tokens, motion, architecture, debugging, and rendering cost.",
  tailwind:"Use Tailwind as a design-system tool: theme variables, variants, responsive states, composition, and production discipline.",
  javascript:"Understand the language and runtime: scope, objects, async work, DOM/Web APIs, modules, performance, and security.",
  typescript:"Model real domains, preserve inference, validate runtime boundaries, and scale type safety without type ceremony.",
  react:"Learn React rendering, state ownership, hooks, effects, refs, concurrency, component APIs, and modern React patterns.",
  nextjs:"Design App Router applications around RSC boundaries, caching, mutations, security, metadata, testing, and deployment.",
  engineering:"Turn components into a maintainable product: API contracts, state strategy, testing, accessibility, security, realtime, architecture, and delivery.",
  seo:"Connect crawlability, indexability, content intent, metadata, structured data, JavaScript SEO, and Core Web Vitals.",
  pwa:"Design installable resilient web apps with manifests, service workers, cache strategies, offline UX, and safe updates.",
  career:"Package technical work into a credible portfolio, GitHub profile, resume, LinkedIn presence, and repeatable job-search system.",
  interview:"Prepare from junior to staff level with concept questions, debugging, live coding, behavioral signals, and frontend system design.",
  resources:"Use the glossary, cheat sheets, official sources, and references as a fast retrieval layer after the course."
};
const acronyms = new Map([
  ["html","HTML"],["css","CSS"],["javascript","JavaScript"],["typescript","TypeScript"],["react","React"],
  ["nextjs","Next.js"],["seo","SEO"],["pwa","PWA"],["api","API"],["http","HTTP"],["dom","DOM"],
  ["rsc","RSC"],["rtl","RTL"],["i18n","i18n"],["ui","UI"],["ux","UX"],["websocket","WebSocket"],
  ["github","GitHub"],["pfs","PFS"],["ci","CI"],["cd","CD"]
]);
function titleFromSlug(slug) {
  return String(slug).split("-").filter(Boolean).map(token => acronyms.get(token) || token[0].toUpperCase()+token.slice(1)).join(" ")
    .replace("Tailwind V4","Tailwind CSS v4");
}
function esc(value) { return String(value ?? "").replace(/[&<>\"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function metaDescription(item) {
  const title = titleFromSlug(item.slug);
  return `Production-oriented coverage of ${title}: fundamentals, implementation choices, trade-offs, failure modes, testing, accessibility, performance, security, and interview reasoning.`;
}
function setMeta(html, selector, value) {
  const attr = selector.startsWith("property:") ? "property" : "name";
  const key = selector.slice(selector.indexOf(":") + 1);
  const re = new RegExp(`<meta\\b(?=[^>]*\\b${attr}=["']${key.replace(/[.*+?^${}()|[\\]\\]/g,"\\$&")}["'])[^>]*>`, "i");
  return html.replace(re, tag => {
    const safe = esc(value);
    return /\bcontent=["'][^"']*["']/i.test(tag)
      ? tag.replace(/\bcontent=["'][^"']*["']/i, `content="${safe}"`)
      : tag.replace(/>$/, ` content="${safe}">`);
  });
}
function removeSeoLinks(html) {
  return html
    .replace(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>\s*/gi, "")
    .replace(/<link\b(?=[^>]*\bhreflang=["'][^"']+["'])[^>]*>\s*/gi, "");
}
function setHtmlLanguage(html) {
  return html.replace(/<html\b([^>]*)>/i, (_, attrs) => {
    let clean = attrs.replace(/\s(?:lang|dir|data-locale)=["'][^"']*["']/gi, "");
    return `<html${clean} lang="en" dir="ltr" data-locale="en">`;
  });
}
function rewriteInternalLinks(html) {
  return html
    .replace(/href=["']\/learn\//g, 'href="/en/learn/')
    .replace(/href=["']\/tracks\//g, 'href="/en/tracks/')
    .replace(/href=["']\/#/g, 'href="/en/#')
    .replace(/href=["']\/(?:index\.html)?["']/g, 'href="/en/"');
}
function seoLinks(faPath, enPath) {
  return `<link rel="canonical" href="__SITE_URL__${enPath}"><link rel="alternate" hreflang="fa" href="__SITE_URL__${faPath}"><link rel="alternate" hreflang="en" href="__SITE_URL__${enPath}"><link rel="alternate" hreflang="x-default" href="__SITE_URL__${faPath}">`;
}
function englishCompanion(item) {
  const title = titleFromSlug(item.slug);
  const track = trackNames[item.track] || titleFromSlug(item.track);
  const tags = (item.tags || []).slice(0,6).map(esc).join(" · ");
  return `<aside class="fm-english-companion" aria-label="English lesson companion"><span class="fm-en-kicker">English deep-guide • ${esc(track)}</span><h2>${esc(title)}</h2><p>${esc(metaDescription(item))}</p><div class="fm-en-grid"><article class="fm-en-card"><h3>🎯 Learning outcomes</h3><ul><li>Explain the concept from first principles and connect it to browser or framework runtime behavior.</li><li>Compare viable implementation strategies and state the trade-offs.</li><li>Recognize production failure modes across accessibility, performance, security, and maintainability.</li></ul></article><article class="fm-en-card"><h3>🧭 Production checklist</h3><ul><li>Define ownership, contracts, loading/error/empty states, observability, and rollback.</li><li>Test logic, boundaries, critical journeys, keyboard behavior, responsive UI, and RTL/LTR acceptance criteria.</li><li>Prefer platform primitives and explicit boundaries before adding abstractions.</li></ul></article><article class="fm-en-card"><h3>⚖️ Decision framework</h3><ul><li>Evaluate API stability, TypeScript quality, runtime/bundle cost, accessibility, maintenance, and exit strategy.</li><li>Keep one source of truth and avoid duplicated state.</li><li>Document when this technique is the wrong choice and what alternative you would use.</li></ul></article><article class="fm-en-card"><h3>💬 Interview drill</h3><ul><li>Define it, explain the mechanism, then give a concrete production example.</li><li>Describe one realistic failure and how you would debug it.</li><li>Justify the test strategy and rollout plan.</li></ul></article></div>${tags ? `<p class="fm-en-tags"><strong>Key terms:</strong> ${tags}</p>` : ""}</aside><div class="fm-fa-deep-dive-label">Persian long-form deep dive follows below. Code, URLs and technical identifiers stay LTR.</div>`;
}
async function updateOriginalHreflang(path, faPath, enPath) {
  let html = await readFile(path, "utf8");
  html = removeSeoLinks(html).replace(/<\/head>/i, `${seoLinks(faPath, faPath)}<!-- fm-fa-canonical-marker --></head>`);
  // Replace the temporary canonical/hreflang bundle with the correct English alternate.
  html = html.replace(seoLinks(faPath, faPath), `<link rel="canonical" href="__SITE_URL__${faPath}"><link rel="alternate" hreflang="fa" href="__SITE_URL__${faPath}"><link rel="alternate" hreflang="en" href="__SITE_URL__${enPath}"><link rel="alternate" hreflang="x-default" href="__SITE_URL__${faPath}">`).replace('<!-- fm-fa-canonical-marker -->','');
  await writeFile(path, html, "utf8");
}

await rm(join(enRoot, "learn"), { recursive:true, force:true });
await rm(join(enRoot, "tracks"), { recursive:true, force:true });

for (const item of map.lessons) {
  const faPath = `/learn/${item.slug}/`;
  const enPath = `/en/learn/${item.slug}/`;
  const sourcePath = join(site, "learn", item.slug, "index.html");
  await updateOriginalHreflang(sourcePath, faPath, enPath);
  let html = await readFile(sourcePath, "utf8");
  html = setHtmlLanguage(html);
  html = html.replaceAll(`__SITE_URL__${faPath}`, `__SITE_URL__${enPath}`);
  html = removeSeoLinks(html).replace(/<\/head>/i, `${seoLinks(faPath,enPath)}</head>`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(titleFromSlug(item.slug))} | Front Mastery</title>`);
  html = setMeta(html, "name:description", metaDescription(item));
  html = setMeta(html, "property:og:title", `${titleFromSlug(item.slug)} | Front Mastery`);
  html = setMeta(html, "property:og:description", metaDescription(item));
  html = setMeta(html, "property:og:locale", "en_US");
  html = setMeta(html, "property:og:image:alt", "Front Mastery — Frontend Engineering Curriculum");
  html = setMeta(html, "name:twitter:title", `${titleFromSlug(item.slug)} | Front Mastery`);
  html = setMeta(html, "name:twitter:description", metaDescription(item));
  html = html.replaceAll('"inLanguage":"fa-IR"','"inLanguage":"en"').replaceAll('"inLanguage":"fa"','"inLanguage":"en"');
  html = html.replace(/<h1([^>]*)>[\s\S]*?<\/h1>/i, `<h1$1>${esc(titleFromSlug(item.slug))}</h1>`);
  if (!html.includes('class="fm-english-companion"')) html = html.replace(/<div class="section-body">/i, `<div class="section-body">${englishCompanion(item)}`);
  html = rewriteInternalLinks(html);
  const out = join(enRoot, "learn", item.slug, "index.html");
  await mkdir(join(enRoot, "learn", item.slug), { recursive:true });
  await writeFile(out, html, "utf8");
}

for (const [key, track] of Object.entries(map.tracks)) {
  const faPath = `/tracks/${key}/`;
  const enPath = `/en/tracks/${key}/`;
  const sourcePath = join(site, "tracks", key, "index.html");
  await updateOriginalHreflang(sourcePath, faPath, enPath);
  let html = await readFile(sourcePath, "utf8");
  const title = trackNames[key] || titleFromSlug(key);
  const description = trackDescriptions[key] || `A production-oriented learning path for ${title}.`;
  html = setHtmlLanguage(html);
  html = html.replaceAll(`__SITE_URL__${faPath}`, `__SITE_URL__${enPath}`);
  html = removeSeoLinks(html).replace(/<\/head>/i, `${seoLinks(faPath,enPath)}</head>`);
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${esc(title)} Track | Front Mastery</title>`);
  html = setMeta(html, "name:description", description);
  html = setMeta(html, "property:og:title", `${title} Track | Front Mastery`);
  html = setMeta(html, "property:og:description", description);
  html = setMeta(html, "property:og:locale", "en_US");
  html = setMeta(html, "property:og:image:alt", "Front Mastery — Frontend Engineering Curriculum");
  html = html.replace(/<h1([^>]*)>[\s\S]*?<\/h1>/i, `<h1$1>${esc(title)}</h1>`);
  html = rewriteInternalLinks(html);
  const outDir = join(enRoot, "tracks", key);
  await mkdir(outDir, { recursive:true });
  await writeFile(join(outDir, "index.html"), html, "utf8");
}

// Rebuild the English sitemap section while preserving the authored Persian entries.
const sitemapPath = join(site, "sitemap.xml");
let sitemap = await readFile(sitemapPath, "utf8");
sitemap = sitemap.replace(/<url>\s*<loc>__SITE_URL__\/en\/(?:learn|tracks)\/[^<]+<\/loc>[\s\S]*?<\/url>\s*/g, "");
const englishUrls = [];
for (const [key] of Object.entries(map.tracks)) englishUrls.push(`<url><loc>__SITE_URL__/en/tracks/${key}/</loc><lastmod>2026-08-29</lastmod><changefreq>weekly</changefreq><priority>0.84</priority></url>`);
for (const item of map.lessons) {
  const sourceMatch = sitemap.match(new RegExp(`<loc>__SITE_URL__/learn/${item.slug}/</loc>\\s*<lastmod>([^<]+)</lastmod>`));
  const lastmod = sourceMatch?.[1] || "2026-08-29";
  englishUrls.push(`<url><loc>__SITE_URL__/en/learn/${item.slug}/</loc><lastmod>${lastmod}</lastmod><changefreq>monthly</changefreq><priority>0.80</priority></url>`);
}
sitemap = sitemap.replace(/<\/urlset>/, `${englishUrls.join("\n")}\n</urlset>`);
await writeFile(sitemapPath, sitemap, "utf8");
console.log(`Generated ${map.lessons.length} English lesson routes and ${Object.keys(map.tracks).length} English track routes.`);
