import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const site = join(root, "site");
const outDir = join(site, "downloads");
const catalog = JSON.parse(await readFile(join(root, "content", "course-map.json"), "utf8"));
const css = await readFile(join(site, "assets", "course.css"), "utf8");

const trackNamesEn = {
  roadmap:"Roadmap", html:"HTML", css:"CSS", tailwind:"Tailwind CSS", javascript:"JavaScript",
  typescript:"TypeScript", react:"React", nextjs:"Next.js", engineering:"Frontend Engineering",
  seo:"SEO", pwa:"PWA", career:"Career", interview:"Interview", resources:"Resources"
};
const acronyms = new Map([
  ["html","HTML"],["css","CSS"],["javascript","JavaScript"],["typescript","TypeScript"],["react","React"],
  ["nextjs","Next.js"],["seo","SEO"],["pwa","PWA"],["api","API"],["http","HTTP"],["dom","DOM"],
  ["rsc","RSC"],["rtl","RTL"],["i18n","i18n"],["ui","UI"],["ux","UX"],["websocket","WebSocket"],
  ["github","GitHub"],["pwa","PWA"]
]);
function englishTitle(slug) {
  return String(slug).split("-").filter(Boolean).map(token => acronyms.get(token) || token[0].toUpperCase()+token.slice(1)).join(" ")
    .replace("Tailwind V4", "Tailwind CSS v4");
}
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>\"]/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[char]));
}
function extractMain(html) {
  return html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0] || "";
}
function simplifyMain(main, slug) {
  return main
    .replace(/<nav\b[^>]*class=["'][^"']*prev-next[^"']*["'][^>]*>[\s\S]*?<\/nav>/gi, "")
    .replace(/<div\b[^>]*class=["'][^"']*chapter-actions[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, "")
    .replace(/<button\b[^>]*class=["'][^"']*(?:complete|copy)[^"']*["'][^>]*>[\s\S]*?<\/button>/gi, "")
    .replaceAll("__SITE_URL__", "")
    .replace(/href=["']\/(?:en\/)?learn\/([^/]+)\/[^"']*["']/gi, 'href="#lesson-$1"')
    .replace(/href=["']\/(?:en\/)?(?:tracks|about|reference)\/[^"']*["']/gi, 'href="#offline-index"')
    .replace(/src=["']\/icons\/[^"']+["']/gi, 'src="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22/%3E"')
    .replace(/\sid=["']main-content["']/i, ` id="main-${slug}"`);
}
function englishSummary(lesson) {
  const title = englishTitle(lesson.slug);
  const track = trackNamesEn[lesson.track] || lesson.track;
  return `<aside class="offline-en-summary"><span>ENGLISH COMPANION • ${escapeHtml(track)}</span><h2>${escapeHtml(title)}</h2><p>Production-oriented coverage of ${escapeHtml(title)} with fundamentals, trade-offs, failure modes, testing, accessibility, performance, security, and interview reasoning.</p><div class="offline-en-grid"><section><h3>🎯 Learn</h3><p>Explain the mechanism, compare alternatives, and connect the topic to real browser or framework behavior.</p></section><section><h3>🧭 Ship</h3><p>Define contracts, states, tests, observability, accessibility, responsive behavior, RTL/LTR, and rollback.</p></section><section><h3>⚖️ Decide</h3><p>Evaluate maintenance, TypeScript quality, runtime cost, ecosystem maturity, and exit strategy.</p></section><section><h3>💬 Interview</h3><p>Define it, give a production example, name a failure mode, and justify the test strategy.</p></section></div></aside><div class="offline-fa-deep">Full Persian long-form deep dive follows below.</div>`;
}

const trackOrder = Object.keys(catalog.tracks);
const groups = new Map(trackOrder.map(track => [track, []]));
for (const lesson of catalog.lessons) groups.get(lesson.track)?.push(lesson);

const chapters = [];
for (const lesson of catalog.lessons) {
  const html = await readFile(join(site, "learn", lesson.slug, "index.html"), "utf8");
  const main = simplifyMain(extractMain(html), lesson.slug);
  chapters.push(`<article class="offline-chapter" id="lesson-${escapeHtml(lesson.slug)}" data-track="${escapeHtml(lesson.track)}" data-title-fa="${escapeHtml(lesson.title)}" data-title-en="${escapeHtml(englishTitle(lesson.slug))}">
    <div class="offline-chapter-meta"><span>${lesson.position} / ${catalog.lessons.length}</span><span data-fa="${escapeHtml(lesson.trackTitle)}" data-en="${escapeHtml(trackNamesEn[lesson.track] || lesson.track)}">${escapeHtml(lesson.trackTitle)}</span><a href="#offline-index" data-fa="↑ فهرست" data-en="↑ Index">↑ فهرست</a></div>
    ${englishSummary(lesson)}
    ${main}
  </article>`);
}

const toc = trackOrder.map(track => {
  const meta = catalog.tracks[track];
  const lessons = groups.get(track) || [];
  return `<section class="offline-track"><h2 data-fa="${escapeHtml(meta.title || track)}" data-en="${escapeHtml(trackNamesEn[track] || track)}">${escapeHtml(meta.title || track)}</h2><ol>${lessons.map(l => `<li><a href="#lesson-${escapeHtml(l.slug)}"><span>${l.position}</span><b data-fa="${escapeHtml(l.title)}" data-en="${escapeHtml(englishTitle(l.slug))}">${escapeHtml(l.title)}</b></a></li>`).join("")}</ol></section>`;
}).join("");

const offlineCss = `
${css}
.fm-topbar,.sidebar,.reading-progress,.skip-link,.fm-local-toc,.fm-download-menu,.chapter-breadcrumb,.section-complete-row,.global-search,.settings-dialog,.toast-stack{display:none!important}
html,body{background:#f7f8fb!important;color:#172033!important} body{font-family:Tahoma,"Segoe UI",Arial,sans-serif;}
.offline-shell{max-width:1120px;margin:auto;padding:32px 22px 80px}.offline-hero{background:linear-gradient(135deg,#fff,#f1f2ff);border:1px solid #dfe4ef;border-radius:28px;padding:34px;margin-bottom:24px;box-shadow:0 18px 50px rgba(31,38,66,.08)}
.offline-hero h1{margin:0 0 12px;font-size:clamp(2rem,5vw,4rem)}.offline-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px;align-items:center}.offline-actions button,.offline-actions a{border:1px solid #d3d9e7;background:#fff;border-radius:12px;padding:10px 14px;color:#172033;font:inherit;cursor:pointer;text-decoration:none}.offline-search{width:100%;margin-top:18px;border:1px solid #cfd6e5;border-radius:14px;padding:13px 14px;font:inherit;background:#fff;color:#172033}
.offline-lang{display:inline-grid;grid-template-columns:1fr 1fr;gap:3px;padding:3px;border:1px solid #d3d9e7;border-radius:12px;background:#fff}.offline-lang button{border:0!important;padding:8px 12px!important;background:transparent!important}.offline-lang button[aria-pressed="true"]{background:#eeecff!important;color:#40349e;font-weight:800}
.offline-index{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:24px 0 54px}.offline-track{background:#fff;border:1px solid #e1e5ee;border-radius:20px;padding:18px}.offline-track h2{margin-top:0}.offline-track ol{margin:0;padding-inline-start:26px}.offline-track li{margin:8px 0}.offline-track a{color:#27314a;text-decoration:none;display:inline-flex;align-items:center}.offline-track a span{display:inline-grid;place-items:center;flex:0 0 auto;width:26px;height:26px;border-radius:8px;background:#f0efff;color:#5142d5;margin-inline-end:8px;font-size:.75rem}.offline-track a b{font-weight:600}
.offline-chapter{display:block;background:#fff;border:1px solid #e0e5ef;border-radius:26px;padding:26px;margin:0 0 28px;box-shadow:0 12px 35px rgba(31,38,66,.06);content-visibility:auto;contain-intrinsic-size:900px}.offline-chapter[hidden]{display:none}.offline-chapter .app-shell,.offline-chapter .content-shell{display:block!important;margin:0!important;padding:0!important;max-width:none!important}.offline-chapter main{display:block!important;margin:0!important;padding:0!important;max-width:none!important}.offline-chapter-meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-bottom:1px solid #e6e9f0;padding-bottom:12px;margin-bottom:18px;color:#657089;font-size:.84rem}.offline-chapter-meta a{margin-inline-start:auto}.offline-chapter .fm-chapter-intro{padding:0!important;background:none!important;border:0!important;box-shadow:none!important}.offline-chapter .course-section{margin:0!important;border:0!important;box-shadow:none!important;padding:0!important}.offline-chapter .section-body{max-width:none!important}.offline-zero{display:none;text-align:center;padding:26px;border:1px dashed #cbd3e3;border-radius:18px;background:#fff}
.offline-en-summary{display:none;border:1px solid #dfe4ef;background:linear-gradient(135deg,#fafaff,#f4fbff);border-radius:18px;padding:18px;margin:0 0 18px;direction:ltr;text-align:left}.offline-en-summary>span{font:800 .7rem/1.4 ui-sans-serif,system-ui;color:#5142d5;letter-spacing:.06em}.offline-en-summary h2{margin:8px 0}.offline-en-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.offline-en-grid section{padding:12px;border:1px solid #e4e7ef;border-radius:14px;background:#fff}.offline-en-grid h3{margin:0 0 5px}.offline-en-grid p{margin:0;color:#556079}.offline-fa-deep{display:none;margin:0 0 14px;padding:10px 12px;border-inline-start:4px solid #6557e8;background:#f7f6ff;color:#556079;border-radius:8px}
html[lang="en"]{direction:ltr}html[lang="en"] body{text-align:left}html[lang="en"] .offline-en-summary,html[lang="en"] .offline-fa-deep{display:block}html[lang="en"] .offline-chapter main{direction:rtl;text-align:right}html[lang="en"] .offline-chapter-meta{direction:ltr}
@media(max-width:760px){.offline-index{grid-template-columns:1fr}.offline-en-grid{grid-template-columns:1fr}.offline-shell{padding:16px 10px 50px}.offline-chapter,.offline-hero{border-radius:18px;padding:18px}}
@media print{.offline-shell{max-width:none;padding:0}.offline-hero{box-shadow:none;border:0;border-radius:0;padding:0 0 20px}.offline-actions,.offline-search,.offline-index{display:none!important}.offline-chapter{content-visibility:visible;contain:none;box-shadow:none;border:0;border-radius:0;padding:0;margin:0;break-before:page}.offline-chapter:first-of-type{break-before:auto}.offline-chapter-meta{font-size:9pt}pre,table,.callout,.mini-card,.offline-en-summary{break-inside:avoid}a{color:inherit;text-decoration:none}}
`;

const documentHtml = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Front Mastery — نسخه کامل آفلاین</title><meta name="description" content="نسخه تک‌فایل و آفلاین Front Mastery شامل ${catalog.lessons.length} فصل با ناوبری فارسی و انگلیسی."><style>${offlineCss.replaceAll("</style>", "<\\/style>")}</style></head><body><div class="offline-shell">
<header class="offline-hero"><small>FRONT MASTERY • OFFLINE EDITION</small><h1 data-fa="مرجع کامل Frontend — نسخه آفلاین" data-en="Front Mastery — Complete Offline Edition">مرجع کامل Frontend — نسخه آفلاین</h1><p data-fa="تمام ${catalog.lessons.length} فصل در یک فایل HTML. جست‌وجو، فهرست داخلی و چاپ/PDF بدون وابستگی به اینترنت کار می‌کند." data-en="All ${catalog.lessons.length} chapters in one self-contained HTML file with bilingual navigation, search, index, and print-to-PDF.">تمام ${catalog.lessons.length} فصل در یک فایل HTML. جست‌وجو، فهرست داخلی و چاپ/PDF بدون وابستگی به اینترنت کار می‌کند.</p><div class="offline-actions"><span class="offline-lang" role="group" aria-label="Language / زبان"><button type="button" data-lang="fa" aria-pressed="true">FA</button><button type="button" data-lang="en" aria-pressed="false">EN</button></span><button type="button" id="offline-print" data-fa="🖨️ چاپ / ذخیره PDF" data-en="🖨️ Print / Save PDF">🖨️ چاپ / ذخیره PDF</button><a href="#offline-index" data-fa="🧭 فهرست فصل‌ها" data-en="🧭 Chapter index">🧭 فهرست فصل‌ها</a><button type="button" id="offline-expand" data-fa="▾ بازکردن پاسخ‌های مصاحبه" data-en="▾ Expand interview answers">▾ بازکردن پاسخ‌های مصاحبه</button></div><input class="offline-search" id="offline-search" type="search" placeholder="جست‌وجو در عنوان و محتوای تمام فصل‌ها…" data-placeholder-fa="جست‌وجو در عنوان و محتوای تمام فصل‌ها…" data-placeholder-en="Search every chapter, topic, and interview answer…" aria-label="جست‌وجوی آفلاین"></header>
<div class="offline-index" id="offline-index">${toc}</div><p class="offline-zero" id="offline-zero" data-fa="نتیجه‌ای پیدا نشد." data-en="No matching chapter found.">نتیجه‌ای پیدا نشد.</p>${chapters.join("\n")}</div>
<script>(()=>{let lang='fa';const q=document.getElementById('offline-search'),items=[...document.querySelectorAll('.offline-chapter')],zero=document.getElementById('offline-zero');const norm=v=>String(v||'').toLowerCase().replaceAll('ي','ی').replaceAll('ك','ک').replace(/\\s+/g,' ').trim();const applySearch=()=>{const x=norm(q?.value);let n=0;items.forEach(el=>{const show=!x||norm((el.dataset.titleFa||'')+' '+(el.dataset.titleEn||'')+' '+el.textContent).includes(x);el.hidden=!show;if(show)n++});zero.style.display=n?'none':'block'};const setLang=next=>{lang=next==='en'?'en':'fa';document.documentElement.lang=lang;document.documentElement.dir=lang==='en'?'ltr':'rtl';document.querySelectorAll('[data-fa][data-en]').forEach(el=>el.textContent=el.dataset[lang]);document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===lang)));if(q)q.placeholder=lang==='en'?q.dataset.placeholderEn:q.dataset.placeholderFa;applySearch()};q?.addEventListener('input',applySearch);document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>setLang(b.dataset.lang)));document.getElementById('offline-print')?.addEventListener('click',()=>window.print());document.getElementById('offline-expand')?.addEventListener('click',()=>document.querySelectorAll('details').forEach(x=>x.open=true));setLang('fa')})();</script></body></html>`;

await mkdir(outDir, { recursive: true });
const output = join(outDir, "front-mastery-offline.html");
await writeFile(output, documentHtml, "utf8");
console.log(`Offline HTML generated: ${output} (${catalog.lessons.length} lessons, FA/EN navigation)`);
