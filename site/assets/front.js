(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const safeGet = (key, fallback = null) => {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  };
  const safeSet = (key, value) => {
    try { localStorage.setItem(key, value); } catch {}
  };
  const escapeHtml = value => {
    const node = document.createElement("span");
    node.textContent = String(value ?? "");
    return node.innerHTML;
  };
  const normalize = value => String(value ?? "")
    .toLocaleLowerCase(document.documentElement.lang === "en" ? "en" : "fa")
    .replaceAll("ي", "ی").replaceAll("ك", "ک").replace(/\s+/g, " ").trim();

  let catalog = [];
  try { catalog = JSON.parse($("#fm-catalog-data")?.textContent || "[]"); } catch {}
  let searchCatalog = catalog;

  const STORAGE = {
    locale: "front-mastery-locale-v1",
    progress: "front-mastery-progress-v1",
  };

  const trackNamesFa = {
    roadmap:"نقشه راه", html:"HTML", css:"CSS", tailwind:"Tailwind CSS",
    javascript:"JavaScript", typescript:"TypeScript", react:"React", nextjs:"Next.js",
    engineering:"مهندسی Frontend", seo:"SEO", pwa:"PWA", career:"بازار کار",
    interview:"مصاحبه", resources:"منابع"
  };
  const trackNamesEn = {
    roadmap:"Roadmap", html:"HTML", css:"CSS", tailwind:"Tailwind CSS",
    javascript:"JavaScript", typescript:"TypeScript", react:"React", nextjs:"Next.js",
    engineering:"Frontend Engineering", seo:"SEO", pwa:"PWA", career:"Career",
    interview:"Interview", resources:"Resources"
  };
  const trackDescriptionsEn = {
    roadmap:"Use the curriculum intentionally, choose a path, set checkpoints, and measure mastery instead of counting hours.",
    html:"Build semantic, accessible, indexable documents with production-grade forms, media, metadata, and browser behavior.",
    css:"Master cascade, layout, responsive design, design tokens, motion, architecture, debugging, and rendering cost.",
    tailwind:"Use Tailwind as a design-system tool: theme variables, variants, responsive states, composition, and production discipline.",
    javascript:"Understand the language and the runtime: scope, objects, async work, DOM/Web APIs, modules, performance, and security.",
    typescript:"Model real domains, preserve inference, validate runtime boundaries, and scale type safety without turning types into ceremony.",
    react:"Learn React's rendering model, state ownership, hooks, effects, refs, concurrency, component APIs, and modern React 19.2 patterns.",
    nextjs:"Design App Router applications around RSC boundaries, caching, mutations, security, metadata, testing, and deployment.",
    engineering:"Turn components into a maintainable product: API contracts, state strategy, testing, accessibility, security, realtime, architecture, and delivery.",
    seo:"Connect crawlability, indexability, content intent, metadata, structured data, JavaScript SEO, and Core Web Vitals.",
    pwa:"Design installable and resilient web apps with manifests, service workers, cache strategies, offline UX, and safe updates.",
    career:"Package technical work into a credible portfolio, GitHub profile, resume, LinkedIn presence, and repeatable job-search system.",
    interview:"Prepare from junior to staff level with concept questions, debugging, live coding, behavioral signals, and frontend system design.",
    resources:"Use the glossary, cheat sheets, official sources, and reference material as a fast retrieval layer after the course."
  };

  const currentUrl = new URL(location.href);
  const urlLocale = currentUrl.searchParams.get("lang");
  const initialLocale = urlLocale === "en" || urlLocale === "fa"
    ? urlLocale
    : (document.documentElement.lang === "en" ? "en" : safeGet(STORAGE.locale, "fa"));
  let locale = initialLocale === "en" ? "en" : "fa";

  function titleFromSlug(slug, fallback = "") {
    const tokens = String(slug || "").split("-").filter(Boolean);
    const acronyms = new Map([
      ["html","HTML"],["css","CSS"],["javascript","JavaScript"],["typescript","TypeScript"],
      ["react","React"],["nextjs","Next.js"],["seo","SEO"],["pwa","PWA"],["api","API"],
      ["http","HTTP"],["dom","DOM"],["rsc","RSC"],["rtl","RTL"],["i18n","i18n"],
      ["ui","UI"],["ux","UX"],["websocket","WebSocket"],["github","GitHub"],
    ]);
    if (!tokens.length) return fallback || "Frontend Engineering";
    return tokens.map(token => acronyms.get(token) || token.charAt(0).toUpperCase() + token.slice(1)).join(" ")
      .replace("Nextjs", "Next.js").replace("Tailwind V4", "Tailwind CSS v4");
  }

  function englishMeta(item) {
    const title = titleFromSlug(item?.slug || item?.id, item?.title);
    const track = item?.trackKey || item?.track || "engineering";
    const tags = (item?.tags || []).filter(Boolean).slice(0, 6);
    return {
      title,
      track,
      trackTitle: trackNamesEn[track] || titleFromSlug(track),
      tags,
      description: `Production-oriented coverage of ${title}. The lesson connects fundamentals, implementation choices, trade-offs, failure modes, testing, accessibility, performance, and interview-level reasoning.`,
    };
  }

  function setTextOnce(element, value) {
    if (!element) return;
    if (!element.dataset.fmFaText) element.dataset.fmFaText = element.textContent.trim();
    element.textContent = value;
  }
  function restoreText(element) {
    if (element?.dataset.fmFaText) element.textContent = element.dataset.fmFaText;
  }

  function setDirectText(element, value, storageKey = "fmFaDirectText") {
    if (!element) return;
    let node = Array.from(element.childNodes).find(child => child.nodeType === Node.TEXT_NODE && child.nodeValue.trim());
    if (!node) { node = document.createTextNode(""); element.prepend(node); }
    if (!element.dataset[storageKey]) element.dataset[storageKey] = node.nodeValue.trim();
    node.nodeValue = `${value} `;
  }

  function restoreDirectText(element, storageKey = "fmFaDirectText") {
    if (!element?.dataset[storageKey]) return;
    let node = Array.from(element.childNodes).find(child => child.nodeType === Node.TEXT_NODE);
    if (!node) { node = document.createTextNode(""); element.prepend(node); }
    node.nodeValue = `${element.dataset[storageKey]} `;
  }

  function translateTrackPage(en) {
    if (!document.body.classList.contains("fm-track-page")) return;
    const match = location.pathname.match(/\/tracks\/([^/]+)\//);
    if (!match) return;
    const track = match[1];
    const trackTitle = trackNamesEn[track] || titleFromSlug(track);
    const hero = $(".fm-track-hero");
    const heroCount = $(".fm-track-hero > div > span");
    const heroTitle = $(".fm-track-hero h1");
    const heroDescription = $(".fm-track-hero > div > p");
    const total = $$(".fm-lesson-card").length;
    const crumb = $(".chapter-breadcrumb span:last-child");
    const sectionKicker = $(".fm-section-head > div > span");
    const sectionTitle = $(".fm-section-head h2");
    const trackSearch = $("#landing-search");
    const primary = $(".fm-track-hero .primary-button");

    if (en) {
      setTextOnce(heroCount, `${total} independent lessons`);
      setTextOnce(heroTitle, trackTitle);
      setTextOnce(heroDescription, trackDescriptionsEn[track] || `A production-oriented learning path for ${trackTitle}.`);
      setTextOnce(crumb, trackTitle);
      setTextOnce(sectionKicker, "Curriculum");
      setTextOnce(sectionTitle, "From foundations to production delivery");
      if (trackSearch) {
        if (!trackSearch.dataset.fmFaPlaceholder) trackSearch.dataset.fmFaPlaceholder = trackSearch.getAttribute("placeholder") || "";
        trackSearch.setAttribute("placeholder", "Search this track…");
      }
      setDirectText(primary, "Start this track");
      $$(".fm-lesson-card").forEach(card => {
        const slug = card.dataset.sectionId || card.getAttribute("href")?.match(/\/learn\/([^/]+)\//)?.[1];
        const item = catalog.find(entry => entry.slug === slug);
        if (!item) return;
        const meta = englishMeta(item);
        const title = $("h3", card);
        const description = $("p", card);
        const lessonTrack = $(".lesson-track", card);
        setTextOnce(title, meta.title);
        setTextOnce(description, meta.description);
        if (lessonTrack) setTextOnce(lessonTrack, `${meta.trackTitle} • Production path`);
        if (!card.dataset.fmFaSearchText) card.dataset.fmFaSearchText = card.dataset.searchText || "";
        card.dataset.searchText = `${meta.title} ${meta.description} ${(meta.tags || []).join(" ")} ${meta.trackTitle}`;
      });
    } else {
      [heroCount, heroTitle, heroDescription, crumb, sectionKicker, sectionTitle].forEach(restoreText);
      if (trackSearch?.dataset.fmFaPlaceholder) trackSearch.setAttribute("placeholder", trackSearch.dataset.fmFaPlaceholder);
      restoreDirectText(primary);
      $$(".fm-lesson-card").forEach(card => {
        restoreText($("h3", card)); restoreText($("p", card)); restoreText($(".lesson-track", card));
        if (card.dataset.fmFaSearchText) card.dataset.searchText = card.dataset.fmFaSearchText;
      });
    }
  }

  function localizeInternalLinks() {
    $$("a[href]").forEach(link => {
      const current = link.getAttribute("href") || "";
      if (!link.dataset.fmOriginalHref && current.startsWith("/")) link.dataset.fmOriginalHref = current;
      const original = link.dataset.fmOriginalHref;
      if (!original) return;
      if (locale !== "en") { link.setAttribute("href", original); return; }
      if (original === "/" || original === "/index.html") { link.setAttribute("href", "/en/"); return; }
      if (original.startsWith("/#")) { link.setAttribute("href", `/en/${original.slice(1)}`); return; }
      if (!/^\/(?:learn|tracks)\//.test(original)) return;
      link.setAttribute("href", `/en${original}`);
    });
  }

  function translateChrome(nextLocale) {
    const en = nextLocale === "en";
    const pairs = [
      [".fm-brand small", "Frontend Engineering Reference"],
      [".fm-main-nav a[href='/#tracks']", "Tracks"],
      [".fm-main-nav a[href='/tracks/interview/']", "Interview"],
      [".fm-main-nav a[href='/tracks/career/']", "Career"],
      ["#settings-title", "Reading settings"],
      ["#settings-title + span", "Theme, typography, density, reading width and code display"],
      ["#settings-done", "Done"],
      ["#settings-reset", "Reset"],
      ["#global-search-dialog .search-dialog-head strong", "Search Front Mastery"],
      ["#global-search-dialog .search-dialog-head span", "Search by topic, technology, level, or keyword"],
    ];
    pairs.forEach(([selector, value]) => {
      const element = $(selector);
      if (en) setTextOnce(element, value); else restoreText(element);
    });

    const settingHeadings = {
      "تم نمایش":"Theme", "پالت رنگ":"Color palette", "سبک رابط":"Interface style",
      "فونت فارسی":"Typography", "تراکم مطالعه":"Reading density", "اندازه نوشته":"Text size",
      "عرض مطالعه":"Reading width", "حالت تمرکز":"Focus mode", "نمایش کد":"Code display"
    };
    $$("#settings-dialog .settings-group h3").forEach(element => {
      if (!element.dataset.fmFaText) element.dataset.fmFaText = element.textContent.trim();
      element.textContent = en ? (settingHeadings[element.dataset.fmFaText] || element.dataset.fmFaText) : element.dataset.fmFaText;
    });
    const choiceLabels = {
      theme:{auto:"System",light:"Light",dark:"Dark"},
      palette:{violet:"Violet",ocean:"Ocean",emerald:"Emerald",sunset:"Sunset",rose:"Rose",graphite:"Graphite",indigo:"Indigo",teal:"Teal",amber:"Amber",cyan:"Cyan",mono:"Monochrome"},
      style:{glass:"Glass",paper:"Paper",minimal:"Minimal",soft:"Soft",contrast:"High contrast"},
      font:{iran:"IRANYekan / IRANSans",vazir:"Vazirmatn",noto:"Noto Arabic",system:"System",estedad:"Estedad",naskh:"Noto Naskh",kufi:"Noto Kufi"},
      density:{compact:"Compact",comfortable:"Comfortable",spacious:"Spacious"},
      width:{compact:"Focused",normal:"Standard",wide:"Wide"}
    };
    [["theme","data-theme-choice"],["palette","data-palette-choice"],["style","data-style-choice"],["font","data-font-choice"],["density","data-density-choice"],["width","data-width-choice"]].forEach(([group,attr]) => {
      $$(`[${attr}]`).forEach(button => {
        if (!button.dataset.fmFaText) button.dataset.fmFaText = button.textContent.trim();
        button.textContent = en ? (choiceLabels[group][button.getAttribute(attr)] || button.dataset.fmFaText) : button.dataset.fmFaText;
      });
    });
    $$("#settings-dialog .setting-switch").forEach(label => {
      if (!label.dataset.fmFaLabel) label.dataset.fmFaLabel = label.textContent.trim();
      let textNode = Array.from(label.childNodes).find(node => node.nodeType === Node.TEXT_NODE);
      if (!textNode) { textNode = document.createTextNode(""); label.append(textNode); }
      const englishLabel = label.querySelector("#focus-mode-toggle") ? "Reduce distracting UI" : "Wrap long code lines";
      textNode.nodeValue = ` ${en ? englishLabel : label.dataset.fmFaLabel}`;
    });

    const searchInput = $("#global-search-input");
    if (searchInput) {
      if (!searchInput.dataset.fmFaPlaceholder) searchInput.dataset.fmFaPlaceholder = searchInput.getAttribute("placeholder") || "";
      searchInput.setAttribute("placeholder", en ? "Search lessons…" : searchInput.dataset.fmFaPlaceholder);
    }
    const network = $("#network-status");
    if (network) network.textContent = en ? (navigator.onLine ? "Online" : "Offline") : (navigator.onLine ? "آنلاین" : "آفلاین");

    $$('[aria-label]').forEach(element => {
      if (!element.dataset.fmFaAria) element.dataset.fmFaAria = element.getAttribute("aria-label") || "";
    });
    if (en) {
      $("#menu-button")?.setAttribute("aria-label", "Open curriculum");
      $("#sidebar-close")?.setAttribute("aria-label", "Close curriculum");
      $("#global-search-toggle")?.setAttribute("aria-label", "Search lessons");
      $("#settings-toggle")?.setAttribute("aria-label", "Reading settings");
      $("#theme-toggle")?.setAttribute("aria-label", "Toggle color theme");
    } else {
      $$('[data-fm-fa-aria]').forEach(element => element.setAttribute("aria-label", element.dataset.fmFaAria));
    }

    $$(".sidebar-track-link").forEach(link => {
      const href = link.getAttribute("href") || "";
      const match = href.match(/\/tracks\/([^/]+)\//);
      const label = $("span", link);
      if (!label || !match) return;
      if (!label.dataset.fmFaText) label.dataset.fmFaText = label.textContent.trim();
      label.textContent = en ? (trackNamesEn[match[1]] || titleFromSlug(match[1])) : label.dataset.fmFaText;
    });

    const activeItem = catalog.find(item => location.pathname.includes(`/learn/${item.slug}/`));
    if (activeItem && en) {
      const meta = englishMeta(activeItem);
      const intro = $(".fm-chapter-intro");
      const h1 = $("h1", intro);
      const p = $("p", intro);
      if (h1) setTextOnce(h1, meta.title);
      if (p) setTextOnce(p, meta.description);
      const sectionH2 = $(".course-section > .section-header h2");
      if (sectionH2) setTextOnce(sectionH2, meta.title);
      const crumb = $$(".chapter-breadcrumb a").at(-1);
      if (crumb) setTextOnce(crumb, meta.trackTitle);
    } else if (activeItem) {
      restoreText($(".fm-chapter-intro h1"));
      restoreText($(".fm-chapter-intro p"));
      restoreText($(".course-section > .section-header h2"));
      restoreText($$(".chapter-breadcrumb a").at(-1));
    }
    translateTrackPage(en);
  }

  function ensureEnglishCompanion() {
    const sectionBody = $(".course-section .section-body");
    if (!sectionBody || $(".fm-english-companion", sectionBody)) return;
    const item = catalog.find(entry => location.pathname.includes(`/learn/${entry.slug}/`));
    if (!item) return;
    const meta = englishMeta(item);
    const tagList = meta.tags.length ? meta.tags : [meta.trackTitle, "Production", "Interview"];
    const topic = escapeHtml(meta.title);
    const companion = document.createElement("aside");
    companion.className = "fm-english-companion";
    companion.setAttribute("aria-label", "English lesson companion");
    companion.innerHTML = `
      <span class="fm-en-kicker">English companion • ${escapeHtml(meta.trackTitle)}</span>
      <h2>${topic}</h2>
      <p>${escapeHtml(meta.description)}</p>
      <div class="fm-en-grid">
        <article class="fm-en-card"><h3>🎯 Learning outcomes</h3><ul>
          <li>Explain ${topic} from first principles and connect it to browser or React runtime behavior.</li>
          <li>Compare at least two implementation strategies and state the trade-offs clearly.</li>
          <li>Recognize production failure modes across accessibility, performance, security, and maintainability.</li>
        </ul></article>
        <article class="fm-en-card"><h3>🧭 Production checklist</h3><ul>
          <li>Define ownership, contracts, loading/error/empty states, observability, and rollback before shipping.</li>
          <li>Test behavior at the right layer: unit/component for logic, integration for boundaries, E2E for critical journeys.</li>
          <li>Keep RTL/LTR, keyboard navigation, responsive layout, and reduced-motion behavior part of acceptance criteria.</li>
        </ul></article>
        <article class="fm-en-card"><h3>⚖️ Decision framework</h3><ul>
          <li>Start with platform capabilities; add a library only when it removes real complexity.</li>
          <li>Evaluate API stability, TypeScript quality, bundle/runtime cost, accessibility, maintenance, and exit strategy.</li>
          <li>Prefer one source of truth and explicit boundaries over duplicated state or overlapping abstractions.</li>
        </ul></article>
        <article class="fm-en-card"><h3>💬 Interview drill</h3><ul>
          <li>Define it in one sentence, explain the mechanism, then give a concrete production example.</li>
          <li>Describe when you would <em>not</em> use it and name a viable alternative.</li>
          <li>Be ready to debug one realistic failure and justify your test strategy.</li>
        </ul></article>
      </div>
      <p class="fm-en-tags"><strong>Key terms:</strong> ${tagList.map(escapeHtml).join(" · ")}</p>`;
    sectionBody.prepend(companion);
    const label = document.createElement("div");
    label.className = "fm-fa-deep-dive-label";
    label.textContent = "Full Persian deep dive follows below — code snippets remain language-neutral and LTR.";
    companion.after(label);
  }

  function ensureLocaleControl() {
    if ($("#fm-locale-control")) return;
    const host = $(".fm-topbar .top-actions") || $(".fm-topbar") || document.body;
    const control = document.createElement("div");
    control.className = "fm-locale-control";
    control.id = "fm-locale-control";
    control.setAttribute("role", "group");
    control.setAttribute("aria-label", "Language / زبان");
    control.innerHTML = '<button type="button" data-locale="fa">FA</button><button type="button" data-locale="en">EN</button>';
    host.prepend(control);
    $$("button", control).forEach(button => button.addEventListener("click", () => setLocale(button.dataset.locale, true)));
  }

  function localeUrl(nextLocale) {
    const path = location.pathname;
    if (path === "/" || path === "/index.html") return nextLocale === "en" ? "/en/" : "/";
    if (path === "/en/" || path === "/en/index.html") return nextLocale === "fa" ? "/" : "/en/";
    const englishRoute = path.match(/^\/en\/(learn|tracks)\/(.+)$/);
    if (englishRoute) return nextLocale === "fa" ? `/${englishRoute[1]}/${englishRoute[2]}${location.hash}` : `${path}${location.hash}`;
    if (/^\/(?:learn|tracks)\//.test(path)) return nextLocale === "en" ? `/en${path}${location.hash}` : `${path}${location.hash}`;
    const url = new URL(location.href);
    if (nextLocale === "en") url.searchParams.set("lang", "en"); else url.searchParams.delete("lang");
    return `${url.pathname}${url.search}${url.hash}`;
  }

  function setLocale(nextLocale, persist = false) {
    locale = nextLocale === "en" ? "en" : "fa";
    if (persist) {
      safeSet(STORAGE.locale, locale);
      const destination = localeUrl(locale);
      if (destination !== `${location.pathname}${location.search}${location.hash}`) {
        location.assign(destination);
        return;
      }
    }
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === "en" ? "ltr" : "rtl";
    document.documentElement.dataset.locale = locale;
    document.body?.setAttribute("dir", locale === "en" ? "ltr" : "rtl");
    $$("#fm-locale-control button").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.locale === locale)));
    translateChrome(locale);
    if (locale === "en") ensureEnglishCompanion();
    localizeInternalLinks();
  }

  ensureLocaleControl();
  setLocale(locale, false);

  // Search — uses the generated index when available and remains functional offline.
  fetch("/assets/search-index.json", { credentials: "same-origin" })
    .then(response => response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`)))
    .then(items => {
      searchCatalog = items.map(item => ({ ...item, slug: item.id || item.slug, track: item.trackKey || item.track }));
      if (dialog?.open) renderSearch();
    })
    .catch(() => { searchCatalog = catalog; });

  const dialog = $("#global-search-dialog");
  const input = $("#global-search-input");
  const results = $("#global-search-results");
  const toggles = [$("#global-search-toggle"), $("#global-search-toggle-secondary")].filter(Boolean);

  function renderSearch() {
    if (!results) return;
    const q = normalize(input?.value);
    const tracks = locale === "en" ? trackNamesEn : trackNamesFa;
    const matched = (q ? searchCatalog.filter(item => {
      const meta = englishMeta(item);
      const text = locale === "en"
        ? `${meta.title} ${meta.description} ${(item.tags || []).join(" ")} ${tracks[item.track] || item.track || ""}`
        : `${item.title} ${item.description || ""} ${(item.tags || []).join(" ")} ${tracks[item.track] || item.track || ""}`;
      return normalize(text).includes(q);
    }) : searchCatalog.slice(0,12)).slice(0,30);
    if (!matched.length) {
      results.innerHTML = `<div class="search-empty">${locale === "en" ? "No matching lesson. Try a shorter keyword or a technology name." : "نتیجه‌ای پیدا نشد. عبارت کوتاه‌تر یا نام فناوری را امتحان کنید."}</div>`;
      return;
    }
    results.innerHTML = matched.map(item => {
      const position = Number(item.position || (catalog.findIndex(entry => entry.slug === (item.slug || item.id)) + 1));
      const meta = englishMeta(item);
      const title = locale === "en" ? meta.title : item.title;
      const href = locale === "en" ? `/en${item.url}` : item.url;
      return `<a class="search-result" href="${href}"><b>${String(position || 0).padStart(2,"0")}</b><span><strong>${escapeHtml(title)}</strong><small>${escapeHtml(tracks[item.track] || item.track || "Front Mastery")}</small></span><em>${locale === "en" ? "Lesson" : "فصل"}</em></a>`;
    }).join("");
  }
  function openSearch() {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    document.body.classList.add("settings-open");
    renderSearch();
    window.setTimeout(() => input?.focus(), 0);
  }
  function closeSearch() {
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close(); else dialog.removeAttribute("open");
    document.body.classList.remove("settings-open");
    toggles[0]?.focus();
  }
  toggles.forEach(button => button.addEventListener("click", openSearch));
  $("#global-search-close")?.addEventListener("click", closeSearch);
  input?.addEventListener("input", renderSearch);
  dialog?.addEventListener("close", () => document.body.classList.remove("settings-open"));
  dialog?.addEventListener("click", event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) closeSearch();
  });
  document.addEventListener("keydown", event => {
    const editable = ["INPUT","TEXTAREA","SELECT"].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); openSearch(); }
    else if (event.key === "/" && !editable && !dialog?.open) { event.preventDefault(); openSearch(); }
  });

  // Global completion is computed from the complete catalog, not only the current page.
  let progress = {};
  try { progress = JSON.parse(safeGet(STORAGE.progress, "{}")) || {}; } catch {}
  function updateGlobalProgress() {
    try { progress = JSON.parse(safeGet(STORAGE.progress, "{}")) || {}; } catch {}
    const completed = catalog.filter(item => progress[`section-${item.slug}`]).length;
    const total = catalog.length;
    const percent = total ? Math.round(completed / total * 100) : 0;
    if ($("#overall-progress-text")) $("#overall-progress-text").textContent = locale === "en" ? `${percent}% complete` : `${percent}٪ تکمیل`;
    if ($("#overall-progress-count")) $("#overall-progress-count").textContent = locale === "en" ? `${completed} of ${total} lessons` : `${completed} از ${total} فصل`;
    if ($("#overall-progress-bar")) $("#overall-progress-bar").style.width = `${percent}%`;
    $$('[data-nav-id]').forEach(link => link.classList.toggle("completed", Boolean(progress[`section-${link.dataset.navId}`])));
  }
  $$('[data-progress-key]').forEach(inputElement => inputElement.addEventListener("change", () => window.setTimeout(updateGlobalProgress, 0)));
  window.addEventListener("storage", event => { if (event.key === STORAGE.progress) updateGlobalProgress(); });
  updateGlobalProgress();

  // Make horizontal data regions discoverable by keyboard.
  $$(".table-wrap").forEach(region => {
    if (!region.hasAttribute("tabindex")) region.tabIndex = 0;
    region.setAttribute("role", "region");
    if (!region.hasAttribute("aria-label")) region.setAttribute("aria-label", locale === "en" ? "Horizontally scrollable table" : "جدول قابل پیمایش افقی");
  });

  // Download hub: full self-contained HTML + pre-generated PDF + print current chapter.
  function ensureDownloadHub() {
    if ($("#fm-download-menu")) return;
    const host = $(".fm-topbar .top-actions");
    if (!host) return;
    const wrapper = document.createElement("div");
    wrapper.className = "fm-download-menu";
    wrapper.id = "fm-download-menu";
    wrapper.innerHTML = `
      <button class="icon-button" id="fm-download-toggle" type="button" aria-expanded="false" aria-label="${locale === "en" ? "Offline downloads" : "دانلود آفلاین"}"><span aria-hidden="true">⇩</span></button>
      <div class="fm-download-popover" id="fm-download-popover" hidden>
        <strong>${locale === "en" ? "Offline learning pack" : "بسته مطالعه آفلاین"}</strong>
        <span>${locale === "en" ? "Keep the full curriculum locally or save the printable handbook." : "کل آموزش را به‌صورت محلی نگه دارید یا نسخه چاپی را ذخیره کنید."}</span>
        <a class="fm-download-link" href="/downloads/front-mastery-offline.html" download><b>H</b><span><strong>${locale === "en" ? "Standalone HTML" : "HTML مستقل"}</strong><small>${locale === "en" ? "Single-file curriculum, works offline" : "تک‌فایل کامل، قابل استفاده بدون اینترنت"}</small></span></a>
        <a class="fm-download-link" href="/downloads/front-mastery-handbook.pdf" download><b>P</b><span><strong>${locale === "en" ? "Condensed PDF handbook" : "کتابچه PDF فشرده"}</strong><small>${locale === "en" ? "110-chapter roadmap; use the standalone HTML for the full deep print edition" : "مرور ۱۱۰ فصل؛ برای PDF کامل، HTML مستقل را Print کنید"}</small></span></a>
        <button class="fm-download-link" id="fm-print-current" type="button" style="width:100%;border:0;background:transparent;text-align:inherit;cursor:pointer"><b>↗</b><span><strong>${locale === "en" ? "Print current chapter" : "چاپ فصل فعلی"}</strong><small>${locale === "en" ? "Use Save as PDF in your browser" : "برای PDF از Save as PDF مرورگر استفاده کنید"}</small></span></button>
      </div>`;
    const anchor = $("#global-search-toggle", host) || host.firstChild;
    host.insertBefore(wrapper, anchor);
    const toggle = $("#fm-download-toggle");
    const popover = $("#fm-download-popover");
    const close = () => { if (!popover) return; popover.hidden = true; toggle?.setAttribute("aria-expanded", "false"); };
    toggle?.addEventListener("click", event => {
      event.stopPropagation();
      popover.hidden = !popover.hidden;
      toggle.setAttribute("aria-expanded", String(!popover.hidden));
    });
    $("#fm-print-current")?.addEventListener("click", () => { close(); window.print(); });
    document.addEventListener("click", event => { if (!wrapper.contains(event.target)) close(); });
    document.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
  }
  ensureDownloadHub();

  // On-this-page navigation for long lessons. It is intentionally hidden on smaller screens.
  function ensureLocalToc() {
    if (!document.body.classList.contains("fm-docs-page") || $("#fm-local-toc")) return;
    const headings = $$(".course-section .section-body h3, .course-section .section-body h4").filter(h => h.textContent.trim().length > 2);
    if (headings.length < 4) return;
    const nav = document.createElement("nav");
    nav.className = "fm-local-toc";
    nav.id = "fm-local-toc";
    nav.setAttribute("aria-label", locale === "en" ? "On this page" : "در این فصل");
    nav.innerHTML = `<strong>${locale === "en" ? "ON THIS PAGE" : "در این فصل"}</strong>`;
    headings.slice(0, 28).forEach((heading, index) => {
      if (!heading.id) heading.id = `topic-${index + 1}`;
      const link = document.createElement("a");
      link.href = `#${heading.id}`;
      link.dataset.depth = heading.tagName === "H4" ? "4" : "3";
      link.textContent = heading.textContent.trim().replace(/^\p{Extended_Pictographic}\s*/u, "");
      nav.append(link);
    });
    document.body.append(nav);
    const links = $$("a", nav);
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!visible) return;
      links.forEach(link => link.classList.toggle("active", link.getAttribute("href") === `#${visible.target.id}`));
    }, { rootMargin:"-18% 0px -70% 0px", threshold:[0,1] });
    headings.forEach(heading => observer.observe(heading));
  }
  ensureLocalToc();

  // Interview bank filters: topic search + seniority filter over all details cards.
  function ensureInterviewFilter() {
    if (!location.pathname.includes("/learn/interview-bank/") || $("#fm-interview-filter")) return;
    const body = $(".course-section .section-body");
    const cards = $$("details", body);
    if (!body || !cards.length) return;
    const filter = document.createElement("div");
    filter.className = "fm-interview-filter";
    filter.id = "fm-interview-filter";
    filter.innerHTML = `
      <input type="search" id="fm-interview-query" placeholder="${locale === "en" ? "Search questions, topics, technologies…" : "جست‌وجوی سؤال، موضوع یا فناوری…"}">
      <select id="fm-interview-level" aria-label="${locale === "en" ? "Interview level" : "سطح مصاحبه"}">
        <option value="">${locale === "en" ? "All levels" : "همه سطح‌ها"}</option>
        <option value="junior">Junior / مقدماتی</option><option value="mid">Mid / متوسط</option>
        <option value="senior">Senior / حرفه‌ای</option><option value="staff">Staff / Scenario</option>
      </select>
      <span class="fm-interview-count" id="fm-interview-count"></span>`;
    body.prepend(filter);
    const query = $("#fm-interview-query");
    const level = $("#fm-interview-level");
    const count = $("#fm-interview-count");
    const apply = () => {
      const q = normalize(query.value);
      const l = level.value;
      let visible = 0;
      cards.forEach(card => {
        const text = normalize(card.textContent);
        const levelTokens = { junior:["junior","مقدماتی"], mid:["mid","متوسط"], senior:["senior","حرفه‌ای"], staff:["staff","lead","سناریو"] };
        const levelMatch = !l || (levelTokens[l] || [l]).some(token => text.includes(normalize(token)));
        const queryMatch = !q || text.includes(q);
        card.hidden = !(levelMatch && queryMatch);
        if (!card.hidden) visible += 1;
      });
      if (count) count.textContent = locale === "en" ? `${visible} of ${cards.length} questions` : `${visible} از ${cards.length} سؤال`;
    };
    query.addEventListener("input", apply);
    level.addEventListener("change", apply);
    apply();
  }
  ensureInterviewFilter();
})();
