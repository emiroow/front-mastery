
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const STORAGE = {
    theme: "front-mastery-theme-v2",
    font: "front-mastery-font-v2",
    readingWidth: "front-mastery-reading-width-v1",
    codeWrap: "front-mastery-code-wrap-v1",
    progress: "front-mastery-progress-v1",
    quizBest: "front-mastery-quiz-best-v1",
  };

  const safeGet = (key, fallback = null) => {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  };
  const safeSet = (key, value) => {
    try { localStorage.setItem(key, value); } catch {}
  };
  const normalize = (value) => String(value ?? "")
    .toLocaleLowerCase("fa")
    .replaceAll("ي", "ی")
    .replaceAll("ك", "ک")
    .replace(/\s+/g, " ")
    .trim();

  const toastElement = $("#toast");
  let toastTimer = 0;
  function showToast(message) {
    if (!toastElement) return;
    toastElement.textContent = message;
    toastElement.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastElement.classList.remove("show"), 2300);
  }

  // Theme, reading settings and font scale
  const themeButton = $("#theme-toggle");
  const settingsDialog = $("#settings-dialog");
  const settingsToggle = $("#settings-toggle");
  const settingsClose = $("#settings-close");
  const themeMedia = window.matchMedia?.("(prefers-color-scheme: dark)");
  const themeMeta = $('meta[name="theme-color"]');
  let themePreference = safeGet(STORAGE.theme, "auto");
  if (!["auto", "light", "dark"].includes(themePreference)) themePreference = "auto";

  function resolvedTheme(preference = themePreference) {
    if (preference === "auto") return themeMedia?.matches ? "dark" : "light";
    return preference;
  }

  function applyTheme(preference, persist = true) {
    themePreference = preference;
    const resolved = resolvedTheme(preference);
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themePreference = preference;
    if (persist) safeSet(STORAGE.theme, preference);
    themeMeta?.setAttribute("content", resolved === "dark" ? "#0d111c" : "#6557e8");
    if (themeButton) {
      themeButton.setAttribute("aria-label", resolved === "dark" ? "فعال‌کردن تم روشن" : "فعال‌کردن تم تیره");
      const symbol = $(".button-symbol", themeButton);
      if (symbol) symbol.textContent = resolved === "dark" ? "☀" : "◐";
    }
    $$('[data-theme-choice]').forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === preference));
    });
  }

  applyTheme(themePreference, false);
  themeButton?.addEventListener("click", () => {
    applyTheme(resolvedTheme() === "dark" ? "light" : "dark");
  });
  $$('[data-theme-choice]').forEach(button => {
    button.addEventListener("click", () => applyTheme(button.dataset.themeChoice));
  });
  themeMedia?.addEventListener?.("change", () => {
    if (themePreference === "auto") applyTheme("auto", false);
  });

  const fontScales = [0.85, 0.92, 1, 1.08, 1.16, 1.24, 1.34];
  let fontIndex = Number(safeGet(STORAGE.font, "2"));
  if (!Number.isInteger(fontIndex) || fontIndex < 0 || fontIndex >= fontScales.length) fontIndex = 2;
  const fontValue = $("#font-value");
  function applyFont(index) {
    fontIndex = Math.max(0, Math.min(fontScales.length - 1, index));
    document.documentElement.style.setProperty("--font-scale", String(fontScales[fontIndex]));
    safeSet(STORAGE.font, String(fontIndex));
    if (fontValue) fontValue.textContent = `${Math.round(fontScales[fontIndex] * 100)}٪`;
    $("#font-decrease")?.toggleAttribute("disabled", fontIndex === 0);
    $("#font-increase")?.toggleAttribute("disabled", fontIndex === fontScales.length - 1);
  }
  applyFont(fontIndex);
  $("#font-decrease")?.addEventListener("click", () => applyFont(fontIndex - 1));
  $("#font-increase")?.addEventListener("click", () => applyFont(fontIndex + 1));

  let readingWidth = safeGet(STORAGE.readingWidth, "normal");
  if (!["compact", "normal", "wide"].includes(readingWidth)) readingWidth = "normal";
  function applyReadingWidth(value) {
    readingWidth = value;
    document.documentElement.dataset.readingWidth = value;
    safeSet(STORAGE.readingWidth, value);
    $$('[data-width-choice]').forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.widthChoice === value));
    });
  }
  applyReadingWidth(readingWidth);
  $$('[data-width-choice]').forEach(button => {
    button.addEventListener("click", () => applyReadingWidth(button.dataset.widthChoice));
  });

  const codeWrapToggle = $("#code-wrap-toggle");
  function applyCodeWrap(enabled) {
    document.documentElement.dataset.codeWrap = String(enabled);
    if (codeWrapToggle) codeWrapToggle.checked = enabled;
    safeSet(STORAGE.codeWrap, String(enabled));
  }
  applyCodeWrap(safeGet(STORAGE.codeWrap, "false") === "true");
  codeWrapToggle?.addEventListener("change", () => applyCodeWrap(codeWrapToggle.checked));

  function openSettings() {
    if (!settingsDialog) return;
    if (typeof settingsDialog.showModal === "function") settingsDialog.showModal();
    else settingsDialog.setAttribute("open", "");
    document.body.classList.add("settings-open");
    settingsToggle?.setAttribute("aria-expanded", "true");
    window.setTimeout(() => settingsDialog.querySelector(".settings-body")?.focus({ preventScroll: true }), 0);
  }
  function closeSettings() {
    if (!settingsDialog) return;
    if (typeof settingsDialog.close === "function" && settingsDialog.open) settingsDialog.close();
    else settingsDialog.removeAttribute("open");
    document.body.classList.remove("settings-open");
    settingsToggle?.setAttribute("aria-expanded", "false");
    settingsToggle?.focus();
  }
  settingsToggle?.addEventListener("click", openSettings);
  settingsClose?.addEventListener("click", closeSettings);
  $("#settings-done")?.addEventListener("click", closeSettings);
  settingsDialog?.addEventListener("close", () => {
    document.body.classList.remove("settings-open");
    settingsToggle?.setAttribute("aria-expanded", "false");
  });
  settingsDialog?.addEventListener("click", event => {
    if (event.target !== settingsDialog) return;
    const rect = settingsDialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (!inside) closeSettings();
  });
  $("#settings-reset")?.addEventListener("click", () => {
    applyTheme("auto");
    applyFont(2);
    applyReadingWidth("normal");
    applyCodeWrap(false);
    showToast("تنظیمات مطالعه بازنشانی شد.");
  });

  // Mobile sidebar
  const sidebar = $("#sidebar");
  const overlay = $("#sidebar-overlay");
  const workspaceElement = $(".workspace");
  const menuButton = $("#menu-button");
  let sidebarReturnFocus = null;
  const openSidebar = () => {
    sidebarReturnFocus = document.activeElement;
    sidebar?.classList.add("open");
    overlay?.classList.add("show");
    document.body.classList.add("no-scroll");
    menuButton?.setAttribute("aria-expanded", "true");
    if (workspaceElement && "inert" in workspaceElement) workspaceElement.inert = true;
    workspaceElement?.setAttribute("aria-hidden", "true");
    window.setTimeout(() => $("#sidebar-close")?.focus(), 0);
  };
  const closeSidebar = (restoreFocus = true) => {
    sidebar?.classList.remove("open");
    overlay?.classList.remove("show");
    document.body.classList.remove("no-scroll");
    menuButton?.setAttribute("aria-expanded", "false");
    if (workspaceElement && "inert" in workspaceElement) workspaceElement.inert = false;
    workspaceElement?.removeAttribute("aria-hidden");
    if (restoreFocus && sidebarReturnFocus instanceof HTMLElement) sidebarReturnFocus.focus();
  };
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.addEventListener("click", openSidebar);
  $("#sidebar-close")?.addEventListener("click", () => closeSidebar());
  overlay?.addEventListener("click", () => closeSidebar());
  $$(".nav-link").forEach(link => link.addEventListener("click", () => {
    if (window.innerWidth <= 1180) closeSidebar(false);
  }));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && sidebar?.classList.contains("open")) closeSidebar();
    if (event.key !== "Tab" || !sidebar?.classList.contains("open")) return;
    const focusable = $$('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])', sidebar)
      .filter(element => element.getClientRects().length > 0);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1180 && sidebar?.classList.contains("open")) closeSidebar(false);
  }, { passive: true });

  // Progress persistence
  let progress = {};
  try { progress = JSON.parse(safeGet(STORAGE.progress, "{}")) || {}; } catch { progress = {}; }
  const progressInputs = $$("[data-progress-key]");
  const sectionInputs = $$("[data-section-check]");
  const courseProgressBar = $("#course-progress-bar");
  const courseProgressText = $("#course-progress-text");
  const courseProgressCount = $("#course-progress-count");

  function persistProgress() {
    safeSet(STORAGE.progress, JSON.stringify(progress));
  }
  function updateProgressUI() {
    let completed = 0;
    sectionInputs.forEach(input => {
      const id = input.dataset.sectionCheck;
      const section = document.getElementById(id);
      const nav = $(`[data-nav-id="${CSS.escape(id)}"]`);
      const checked = input.checked;
      section?.classList.toggle("is-complete", checked);
      nav?.classList.toggle("completed", checked);
      if (checked) completed += 1;
    });
    const total = sectionInputs.length;
    const percentage = total ? Math.round((completed / total) * 100) : 0;
    if (courseProgressBar) courseProgressBar.style.width = `${percentage}%`;
    if (courseProgressText) courseProgressText.textContent = `${percentage}٪ تکمیل`;
    if (courseProgressCount) courseProgressCount.textContent = `${completed} از ${total} فصل`;
  }
  progressInputs.forEach(input => {
    const key = input.dataset.progressKey;
    input.checked = Boolean(progress[key]);
    input.addEventListener("change", () => {
      progress[key] = input.checked;
      persistProgress();
      updateProgressUI();
    });
  });
  updateProgressUI();

  $("#reset-progress")?.addEventListener("click", () => {
    const confirmed = window.confirm("همه تیک‌های مطالعه و مسیر منعطف تسلط پاک شوند؟");
    if (!confirmed) return;
    progress = {};
    progressInputs.forEach(input => { input.checked = false; });
    persistProgress();
    updateProgressUI();
    showToast("پیشرفت مطالعه پاک شد.");
  });

  // Copy code
  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
  $$(".copy-code").forEach(button => {
    button.addEventListener("click", async () => {
      const code = $("pre code", button.closest(".codebox"))?.textContent ?? "";
      try {
        await copyText(code);
        const previous = button.textContent;
        button.textContent = "کپی شد ✓";
        button.classList.add("copied");
        window.setTimeout(() => {
          button.textContent = previous;
          button.classList.remove("copied");
        }, 1500);
      } catch {
        showToast("کپی خودکار ممکن نشد؛ کد را دستی انتخاب کنید.");
      }
    });
  });

  // Global search
  const globalSearch = $("#global-search");
  const searchStatus = $("#search-status");
  const searchableSections = $$(".course-section");
  let searchTimer = 0;
  function applyGlobalSearch() {
    const query = normalize(globalSearch?.value);
    let visible = 0;
    searchableSections.forEach(section => {
      const haystack = normalize(`${section.dataset.searchMeta ?? ""} ${section.textContent ?? ""}`);
      const matches = !query || haystack.includes(query);
      section.classList.toggle("search-hidden", !matches);
      if (matches) visible += 1;
    });
    if (!query) {
      if (searchStatus) searchStatus.hidden = true;
      return;
    }
    if (searchStatus) {
      searchStatus.hidden = false;
      searchStatus.textContent = `${visible} فصل مرتبط با «${globalSearch.value.trim()}»`;
    }
  }
  globalSearch?.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = window.setTimeout(applyGlobalSearch, 80);
  });
  document.addEventListener("keydown", event => {
    const tag = document.activeElement?.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (event.key === "/" && !isTyping) {
      event.preventDefault();
      globalSearch?.focus();
    }
    if (event.key === "Escape" && document.activeElement === globalSearch && globalSearch?.value) {
      globalSearch.value = "";
      applyGlobalSearch();
    }
  });

  // Active navigation
  const navLinks = $$(".nav-link");
  const observedSections = $$(".course-section");
  const observer = new IntersectionObserver(entries => {
    const candidates = entries
      .filter(entry => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
    if (!candidates.length) return;
    const id = candidates[0].target.id;
    navLinks.forEach(link => link.classList.toggle("active", link.dataset.navId === id));
  }, { rootMargin: "-18% 0px -68% 0px", threshold: [0, .05, .2, .5] });
  observedSections.forEach(section => observer.observe(section));

  // Expand / collapse controls
  $$("[data-expand-within]").forEach(button => {
    button.addEventListener("click", () => {
      const root = document.getElementById(button.dataset.expandWithin);
      $$("details", root).forEach(details => { details.open = true; });
    });
  });
  $$("[data-collapse-within]").forEach(button => {
    button.addEventListener("click", () => {
      const root = document.getElementById(button.dataset.collapseWithin);
      $$("details", root).forEach(details => { details.open = false; });
    });
  });

  // Q&A filter and random selection
  const qaSearch = $("#qa-search");
  const qaCategory = $("#qa-category");
  const qaLevel = $("#qa-level");
  const qaMarket = $("#qa-market");
  const qaCards = $$(".qa-card");
  const qaCount = $("#qa-result-count");
  const qaEmpty = $("#qa-empty");

  function visibleQACards() {
    return qaCards.filter(card => !card.hidden);
  }
  function applyQAFilters() {
    const query = normalize(qaSearch?.value);
    const category = qaCategory?.value ?? "";
    const level = qaLevel?.value ?? "";
    const market = qaMarket?.value ?? "";
    let count = 0;
    qaCards.forEach(card => {
      const matchesText = !query || normalize(card.textContent).includes(query);
      const matchesCategory = !category || card.dataset.category === category;
      const matchesLevel = !level || card.dataset.level === level;
      const cardMarket = card.dataset.market ?? "both";
      const matchesMarket = !market
        || (market === "iran" && (cardMarket === "iran" || cardMarket === "both"))
        || (market === "international" && (cardMarket === "international" || cardMarket === "both"))
        || (market === "both" && cardMarket === "both");
      const visible = matchesText && matchesCategory && matchesLevel && matchesMarket;
      card.hidden = !visible;
      if (visible) count += 1;
    });
    if (qaCount) qaCount.textContent = `${count} سؤال نمایش داده می‌شود.`;
    if (qaEmpty) qaEmpty.hidden = count !== 0;
  }
  [qaSearch, qaCategory, qaLevel, qaMarket].forEach(control => control?.addEventListener("input", applyQAFilters));
  $("#qa-reset")?.addEventListener("click", () => {
    if (qaSearch) qaSearch.value = "";
    if (qaCategory) qaCategory.value = "";
    if (qaLevel) qaLevel.value = "";
    if (qaMarket) qaMarket.value = "";
    applyQAFilters();
    qaSearch?.focus();
  });
  function scrollToRandomQA() {
    const pool = visibleQACards();
    if (!pool.length) {
      showToast("در فیلتر فعلی سؤالی وجود ندارد.");
      return null;
    }
    const card = pool[Math.floor(Math.random() * pool.length)];
    card.open = true;
    card.scrollIntoView({ behavior: "smooth", block: "center" });
    card.classList.remove("flash");
    requestAnimationFrame(() => card.classList.add("flash"));
    window.setTimeout(() => card.classList.remove("flash"), 1500);
    return card;
  }
  $("#random-qa")?.addEventListener("click", scrollToRandomQA);

  // Speaking practice dialog
  const practiceDialog = $("#practice-dialog");
  const practiceQuestion = $("#practice-question");
  const practiceAnswer = $("#practice-answer");
  const practiceTimer = $("#practice-timer");
  const revealPractice = $("#practice-reveal");
  let practiceSeconds = 90;
  let practiceInterval = 0;
  let practiceRunning = false;

  function renderPracticeTimer() {
    if (!practiceTimer) return;
    const minutes = Math.floor(practiceSeconds / 60);
    const seconds = String(practiceSeconds % 60).padStart(2, "0");
    practiceTimer.textContent = `${minutes}:${seconds}`;
  }
  function stopPracticeTimer() {
    clearInterval(practiceInterval);
    practiceRunning = false;
  }
  function startPracticeTimer() {
    stopPracticeTimer();
    practiceRunning = true;
    practiceInterval = window.setInterval(() => {
      practiceSeconds -= 1;
      renderPracticeTimer();
      if (practiceSeconds <= 0) {
        stopPracticeTimer();
        showToast("۹۰ ثانیه تمام شد؛ پاسخ را جمع‌بندی کن.");
      }
    }, 1000);
  }
  function openPractice(card) {
    if (!card || !practiceDialog) return;
    const question = $(".qa-question", card)?.textContent?.trim() ?? "";
    const answer = $(".qa-answer p", card)?.textContent?.trim() ?? "";
    practiceQuestion.textContent = question;
    practiceAnswer.textContent = answer;
    practiceAnswer.hidden = true;
    revealPractice.textContent = "نمایش پاسخ";
    practiceSeconds = 90;
    renderPracticeTimer();
    if (typeof practiceDialog.showModal === "function") practiceDialog.showModal();
    else practiceDialog.setAttribute("open", "");
    startPracticeTimer();
  }
  $$(".speak-practice").forEach(button => {
    button.addEventListener("click", () => openPractice(button.closest(".qa-card")));
  });
  $("#hero-random")?.addEventListener("click", () => {
    const pool = qaCards;
    if (!pool.length) return;
    openPractice(pool[Math.floor(Math.random() * pool.length)]);
  });
  revealPractice?.addEventListener("click", () => {
    const willShow = practiceAnswer.hidden;
    practiceAnswer.hidden = !willShow;
    revealPractice.textContent = willShow ? "پنهان‌کردن پاسخ" : "نمایش پاسخ";
    if (willShow) stopPracticeTimer();
  });
  $("#practice-restart")?.addEventListener("click", () => {
    practiceSeconds = 90;
    renderPracticeTimer();
    startPracticeTimer();
    practiceAnswer.hidden = true;
    revealPractice.textContent = "نمایش پاسخ";
  });
  function closePractice() {
    stopPracticeTimer();
    if (practiceDialog?.open && typeof practiceDialog.close === "function") practiceDialog.close();
    else practiceDialog?.removeAttribute("open");
  }
  $("#practice-close")?.addEventListener("click", closePractice);
  practiceDialog?.addEventListener("close", stopPracticeTimer);
  practiceDialog?.addEventListener("cancel", stopPracticeTimer);

  // Quiz
  const quizData = [{"q":"در یک event، سه بار `setCount(count + 1)` با count=0 اجرا شود، مقدار نهایی معمولاً چیست؟","options":["۳","۱","۰","وابسته به مرورگر"],"correct":1,"explain":"هر سه فراخوانی snapshot صفر را می‌بینند و مقدار ۱ را queue می‌کنند. برای ۳ از updater function استفاده می‌شود."},{"q":"کدام مورد استفاده اصلی useEffect است؟","options":["محاسبه fullName از دو state","مرتب‌سازی ساده آرایه هنگام render","همگام‌سازی subscription بیرونی","مدیریت کلیک دکمه"],"correct":2,"explain":"Effect برای synchronization با سیستم بیرونی است؛ derived value و event logic جای دیگری قرار می‌گیرند."},{"q":"کدام key برای لیست قابل reorder مناسب‌تر است؟","options":["index آرایه","Math.random()","شناسه پایدار domain","متن نمایشی که ممکن است تکراری باشد"],"correct":2,"explain":"key باید بین renderها پایدار و بین siblingها یکتا باشد و هویت واقعی item را نمایش دهد."},{"q":"تفاوت محوری useLayoutEffect با useEffect چیست؟","options":["فقط در class کار می‌کند","قبل از paint و blocking اجرا می‌شود","dependency نمی‌گیرد","روی سرور اجرا می‌شود"],"correct":1,"explain":"Layout Effect پس از DOM commit و پیش از paint اجرا می‌شود؛ برای اندازه‌گیری بدون flicker و با هزینه blocking."},{"q":"کدام type برای children عمومی مناسب‌تر است؟","options":["ReactNode","HTMLElement","JSX.IntrinsicElements","unknown[]"],"correct":0,"explain":"ReactNode تمام مقادیری را که React می‌تواند render کند پوشش می‌دهد."},{"q":"کدام جمله درباره useMemo صحیح است؟","options":["یک تضمین معنایی دائمی است","همیشه performance را بهتر می‌کند","نتیجه محاسبه pure را به‌عنوان optimization cache می‌کند","side effect را فقط یک بار اجرا می‌کند"],"correct":2,"explain":"useMemo optimization است و محل side effect نیست؛ باید کد بدون آن هم صحیح باشد."},{"q":"چرا `value={{user, login}}` در Context ممکن است render اضافی بسازد؟","options":["JSX object را clone عمیق می‌کند","هر render object با identity جدید می‌سازد","Context object نمی‌پذیرد","login async است"],"correct":1,"explain":"Provider value با Object.is مقایسه می‌شود؛ object جدید همه مصرف‌کنندگان را علامت می‌زند."},{"q":"برای داده JSON از API در TypeScript چه رویکردی امن‌تر است؟","options":["`as User` مستقیم","`any` و optional chaining","دریافت unknown و validation runtime","تعریف interface کافی است"],"correct":2,"explain":"TypeScript runtime validation ندارد؛ مرز خارجی باید parse/validate شود."},{"q":"useTransition برای کدام update نامناسب است؟","options":["تعویض tab سنگین","navigation غیر فوری","مقدار مستقیم input کنترل‌شده","فیلتر لیست سنگین"],"correct":2,"explain":"state کنترل‌کننده input باید urgent بماند؛ نتیجه سنگین را transition/defer می‌کنیم."},{"q":"Suspense با کدام حالت به‌طور خودکار فعال نمی‌شود؟","options":["React.lazy","منبع داده framework سازگار","Promise خوانده‌شده با use","fetch داخل useEffect"],"correct":3,"explain":"Effect بعد از commit اجرا می‌شود و render چیزی suspend نمی‌کند."},{"q":"کدام ابزار source of truth مناسب‌تری برای page و filter قابل اشتراک است؟","options":["ref","URL search params","local variable","Context بدون persistence"],"correct":1,"explain":"URL قابل bookmark، share و back/forward است و state navigation را درست مدل می‌کند."},{"q":"staleTime در TanStack Query چه چیزی را کنترل می‌کند؟","options":["زمان حذف query غیرفعال","مدت fresh تلقی‌شدن داده","timeout شبکه","مدت نمایش spinner"],"correct":1,"explain":"staleTime freshness را تعیین می‌کند؛ gcTime زمان نگهداری cache غیرفعال است."},{"q":"کدام مورد security واقعی برای Protected Route است؟","options":["پنهان‌کردن دکمه","redirect سمت کلاینت","authorization در endpoint سرور","minify کردن bundle"],"correct":2,"explain":"guard کلاینت UX است؛ سرور باید هر عمل را authorize کند."},{"q":"React.memo چه چیزی را مقایسه می‌کند؟","options":["DOM نهایی را عمیق","props را به‌طور پیش‌فرض سطحی با Object.is","state تمام فرزندان","خروجی شبکه"],"correct":1,"explain":"memo می‌تواند render ناشی از parent را وقتی props برابرند skip کند؛ state و Context خود component همچنان اثر دارند."},{"q":"چرا mutation state خطرناک است؟","options":["React فقط object frozen می‌پذیرد","identity ممکن است تغییر را نشان ندهد و snapshot قبلی آلوده شود","JavaScript mutation ندارد","فقط TypeScript خطا می‌دهد"],"correct":1,"explain":"React و selectorها به identity تکیه دارند و renderها باید snapshot قابل اتکا داشته باشند."},{"q":"کدام query در Testing Library برای انتظار async حضور عنصر مناسب است؟","options":["queryByRole","getByRole","findByRole","getAllByTestId"],"correct":2,"explain":"findBy promise برمی‌گرداند و تا حضور عنصر منتظر می‌ماند."},{"q":"در modal، پس از بسته‌شدن focus معمولاً کجا باید برگردد؟","options":["body","اولین input صفحه","عنصر trigger قبلی","هیچ‌جا"],"correct":2,"explain":"بازگرداندن focus به trigger، context کاربر keyboard/screen reader را حفظ می‌کند."},{"q":"Hydration mismatch معمولاً از کدام مورد می‌آید؟","options":["CSS module","render غیردترمینیستیک مثل Date/Math.random","استفاده از button","type alias"],"correct":1,"explain":"HTML سرور و render اولیه client باید یکسان باشند."},{"q":"Server Component به‌طور معمول کدام قابلیت را مستقیماً ندارد؟","options":["دسترسی به database سرور","حذف کد از bundle client","useState و event handler کلاینت","render component سرور"],"correct":2,"explain":"تعامل و Hookهای client در Client Component قرار می‌گیرند."},{"q":"کدام راه برای Error Boundary صحیح‌تر است؟","options":["try/catch دور JSX والد","class boundary یا boundary framework","useMemo با fallback","CSS display none"],"correct":1,"explain":"Error Boundary خطای render/lifecycle subtree را با API مربوط مدیریت می‌کند؛ try/catch عادی render child را نمی‌گیرد."},{"q":"functional updater چه زمانی ضروری‌تر است؟","options":["وقتی state بعدی به state queue قبلی وابسته است","برای تمام stringها","فقط SSR","وقتی ref داریم"],"correct":0,"explain":"updaterها به‌ترتیب روی state pending اعمال می‌شوند و stale snapshot را دور می‌زنند."},{"q":"کدام جمله درباره ref درست است؟","options":["تغییر current همیشه render می‌آورد","برای داده‌ای که UI باید نمایش دهد بهترین انتخاب است","object پایدار mutable است و تغییرش render نمی‌آورد","فقط class component دارد"],"correct":2,"explain":"ref برای DOM و mutable escape hatch است؛ داده UI در state قرار می‌گیرد."},{"q":"Discriminated union چه مزیتی دارد؟","options":["bundle را خودکار کوچک می‌کند","حالت‌های نامعتبر را در type system حذف می‌کند","API را runtime validate می‌کند","Effect را cancel می‌کند"],"correct":1,"explain":"هر variant قرارداد خودش را دارد و narrowing/exhaustiveness ممکن می‌شود؛ validation runtime جداست."},{"q":"بهترین درمان object dependency ناپایدار Effect معمولاً چیست؟","options":["خاموش‌کردن lint","JSON.stringify dependency","ساخت object داخل Effect و وابستگی primitive","قرار دادن global variable"],"correct":2,"explain":"dependency مصنوعی را حذف و reactive input واقعی را اعلام می‌کنیم."},{"q":"useSyncExternalStore چه کاری می‌کند؟","options":["فرم را submit می‌کند","اشتراک سازگار React در store خارجی","CSS را inject می‌کند","component را lazy می‌کند"],"correct":1,"explain":"subscribe/getSnapshot را برای concurrent rendering و SSR استاندارد می‌کند."},{"q":"کدام مورد برای XSS همچنان خطر است؟","options":["متن داخل JSX عادی","dangerouslySetInnerHTML با HTML ناشناس","type checking strict","React.memo"],"correct":1,"explain":"HTML غیرقابل‌اعتماد باید با sanitizer معتبر پاک‌سازی و policy امنیتی محدود شود."},{"q":"برای لیست ۱۰۰هزار row، کدام بهینه‌سازی بیشترین اثر محتمل را دارد؟","options":["useCallback برای همه handlerها","virtualization و pagination/server filtering","تبدیل همه divها به span","Context بزرگ‌تر"],"correct":1,"explain":"کاهش DOM/render work بنیادی‌تر از memoization ریز است."},{"q":"React Compiler چه چیزی را هدف می‌گیرد؟","options":["تبدیل TypeScript به database","memoization build-time بر اساس قواعد React","جایگزینی router","اجرای CSS"],"correct":1,"explain":"Compiler memoization component/Hook را خودکار می‌کند، ولی purity، تست و profiling همچنان لازم‌اند."},{"q":"در React 19 برای component جدید، ref چگونه می‌تواند دریافت شود؟","options":["فقط با findDOMNode","به‌عنوان prop","فقط با string ref","امکان ندارد"],"correct":1,"explain":"React 19 ref را برای function component به‌عنوان prop پشتیبانی می‌کند؛ forwardRef برای سازگاری قدیمی هنوز دیده می‌شود."},{"q":"Activity در حالت hidden چه تفاوت مهمی با CSS display:none دارد؟","options":["هیچ تفاوتی ندارد","state را پاک می‌کند","UI را پنهان و Effectها را cleanup می‌کند ولی state را حفظ می‌کند","فقط رنگ را عوض می‌کند"],"correct":2,"explain":"Activity lifecycle subtree پنهان را مدیریت می‌کند؛ CSS فقط paint/visibility را تغییر می‌دهد."},{"q":"useEffectEvent برای چه مسئله‌ای طراحی شده است؟","options":["ساخت state global","منطق non-reactive داخل Effect با latest values","جایگزینی Router","تزریق CSS"],"correct":1,"explain":"Effect Event latest committed props/state را می‌بیند بدون اینکه dependency غیرضروری اتصال را restart کند؛ فقط در context Effect استفاده می‌شود."},{"q":"useActionState چه خروجی‌هایی می‌دهد؟","options":["فقط Promise","state نتیجه، action dispatcher و pending","DOM ref و cleanup","query cache"],"correct":1,"explain":"این Hook نتیجه Action و وضعیت pending را با dispatcher مربوط هماهنگ می‌کند."},{"q":"useOptimistic به‌تنهایی کدام مورد را حل نمی‌کند؟","options":["نمایش UI موقت","محاسبه state optimistic","rollback و conflict policy","کاهش latency ادراکی"],"correct":2,"explain":"rollback، retry و reconcile با حقیقت server باید جدا طراحی شوند."},{"q":"Activity hidden چه رفتاری دارد؟","options":["state را همیشه پاک می‌کند","فقط opacity را صفر می‌کند","UI را پنهان و Effectها را cleanup ولی state را حفظ می‌کند","Component را به Server Component تبدیل می‌کند"],"correct":2,"explain":"Activity lifecycle subtree پنهان را مدیریت و state را برای بازگشت حفظ می‌کند."},{"q":"در Browser WebSocket، bufferedAmount چه چیزی را نشان می‌دهد؟","options":["تعداد کاربران online","byteهای queueشده برای ارسال","تعداد event listenerها","سرعت CPU"],"correct":1,"explain":"برای backpressure تقریبی می‌توان high-water mark بر اساس bufferedAmount تعریف کرد."},{"q":"چرا reconnect WebSocket بدون sync endpoint کافی نیست؟","options":["چون URL عوض می‌شود","چون eventهای زمان قطع ممکن است از دست رفته باشند","چون JSON ممنوع است","چون React render نمی‌کند"],"correct":1,"explain":"با sequence/cursor باید gap را از snapshot یا syncAfter پر و duplicateها را حذف کرد."},{"q":"Browser WebSocket درباره Authorization header چه محدودیتی دارد؟","options":["فقط Basic می‌پذیرد","header دلخواه در constructor قابل افزودن نیست","فقط در Firefox کار می‌کند","Cookie ارسال نمی‌شود"],"correct":1,"explain":"معمولاً cookie امن، ticket کوتاه‌عمر یا subprotocol استفاده می‌شود."},{"q":"exactOptionalPropertyTypes چه تفاوتی را مهم می‌کند؟","options":["string و number","نبودن property و property با مقدار undefined","class و function","CSS و JSX"],"correct":1,"explain":"در patch API و controlled props، absent و undefined/null می‌توانند معنای متفاوت داشته باشند."},{"q":"Type-level test چه چیزی را می‌سنجد؟","options":["سرعت شبکه","قرارداد inference و خطاهای compile-time","رنگ UI","Memory leak Browser"],"correct":1,"explain":"expectTypeOf، tsd و @ts-expect-error برای regression قرارداد type استفاده می‌شوند."},{"q":"Generic خوب معمولاً چه کاری می‌کند؟","options":["همه typeها را any می‌کند","بین چند ورودی/خروجی رابطه type می‌سازد","runtime validation می‌کند","bundle را خودکار نصف می‌کند"],"correct":1,"explain":"مثلاً items، selected value و onChange را با T مرتبط می‌کند."},{"q":"در React Router، Data Mode چه چیزی اضافه می‌کند؟","options":["فقط CSS","loader/action و pending/error مرتبط با route","WebSocket server","TypeScript compiler"],"correct":1,"explain":"Data routers lifecycle داده و mutation را در سطح route مدل می‌کنند."},{"q":"Idempotency-Key در چه سناریویی حیاتی‌تر است؟","options":["تغییر theme","retry ایجاد سفارش/پرداخت پس از timeout نامعلوم","render یک span","hover tooltip"],"correct":1,"explain":"server باید command تکراری با همان کلید را دوباره اجرا نکند."},{"q":"HTTP 412 در update با If-Match معمولاً یعنی چه؟","options":["login موفق","نسخه resource تغییر کرده و conflict وجود دارد","فایل خیلی بزرگ است","cache fresh است"],"correct":1,"explain":"Optimistic concurrency باید به UX compare/merge/reload تبدیل شود."},{"q":"بهترین معیار اولیه انتخاب package چیست؟","options":["بیشترین ستاره","حل مسئله مشخص با API/maintenance/exit plan مناسب","بزرگ‌ترین bundle","وجود logo زیبا"],"correct":1,"explain":"محبوبیت signal است؛ fit، maintenance، a11y، security و migration معیار تصمیم‌اند."},{"q":"کدام import در Monorepo معمولاً باید ممنوع باشد؟","options":["app → package public API","app web → فایل داخلی app admin","package ui → token package","test → test-utils"],"correct":1,"explain":"appها نباید source داخلی یکدیگر را import کنند؛ contract مشترک در package مستقل قرار می‌گیرد."},{"q":"سه ستون اصلی Observability چیست؟","options":["HTML/CSS/JS","Errors، Metrics و Traces/Events","Redux/Router/Query","Build/Test/Lint فقط"],"correct":1,"explain":"ترکیب آن‌ها user impact، روند و مسیر root cause را روشن می‌کند."},{"q":"چرا index.html نباید مانند asset hashدار یک سال immutable باشد؟","options":["HTML قابل cache نیست","باید سریع به chunkهای release جدید اشاره کند","Browser HTML را نمی‌خواند","React اجازه نمی‌دهد"],"correct":1,"explain":"HTML قدیمی به chunk حذف‌شده اشاره می‌کند و chunk load error می‌سازد."},{"q":"Feature flag جایگزین کدام مورد نیست؟","options":["rollout تدریجی","kill switch","authorization server-side","A/B targeting"],"correct":2,"explain":"Flag فقط UX/release control است و مجوز امنیتی نیست."},{"q":"در stack دارای RSC، patch management باید چه چیزی را هماهنگ کند؟","options":["فقط CSS","React core، react-server-dom packages و Framework","فقط browser extension","فقط lint config"],"correct":1,"explain":"packageهای protocol/server-facing و Framework باید مطابق advisory رسمی هماهنگ شوند."},{"q":"رزومه فنی قوی‌تر کدام است؟","options":["فهرست ۳۰ پکیج","مسئله، اقدام فنی، نتیجه قابل اثبات و مقیاس","نوشتن «Senior» چندبار","تعداد زیاد Todo app"],"correct":1,"explain":"Outcome و evidence کیفیت و ownership را بهتر از فهرست ابزار نشان می‌دهد."},{"q":"در App Router، Componentها به‌صورت پیش‌فرض کجا اجرا می‌شوند؟","options":["فقط Browser","Server Component هستند","Service Worker","فقط Edge"],"correct":1,"explain":"در app directory، Componentها به‌صورت پیش‌فرض Server Component هستند؛ برای state/event از use client استفاده می‌شود."},{"q":"کدام فایل در Next.js 16 جای نام middleware.ts را گرفته است؟","options":["edge.ts","proxy.ts","gateway.ts","before.ts"],"correct":1,"explain":"Next.js 16 نام Proxy را برای روشن‌کردن مرز شبکه و اجرای قبل از request به‌کار می‌برد."},{"q":"وظیفه اصلی loading.tsx چیست؟","options":["ساخت Service Worker","تعریف Suspense fallback segment","تولید robots.txt","اعتبارسنجی FormData"],"correct":1,"explain":"loading.tsx fallback segment را برای navigation/streaming فراهم می‌کند."},{"q":"کدام مورد برای انتقال از Server Component به Client مناسب‌تر است؟","options":["DB client","class instance","DTO ساده serializable","DOM node"],"correct":2,"explain":"مرز server/client باید داده حداقلی و serializable داشته باشد."},{"q":"use cache در Next.js 16 چه مفهومی دارد؟","options":["Client state global","cacheable کردن route/component/function","حذف همه fetchها","ذخیره token"],"correct":1,"explain":"use cache همراه Cache Components scope را cacheable می‌کند و lifetime/tag لازم دارد."},{"q":"برای invalidation چند route که یک داده مشترک دارند، کدام انتخاب مناسب‌تر است؟","options":["فقط reload Browser","cache tag domain-based","Math.random در URL","localStorage"],"correct":1,"explain":"Tag وابستگی domain را بین مصرف‌کنندگان مختلف مشخص می‌کند."},{"q":"Server Action باید از نظر امنیت چگونه دیده شود؟","options":["فقط از UI قابل فراخوانی","endpoint عمومی نیازمند auth و validation","کاملاً امن چون server است","بدون CSRF"],"correct":1,"explain":"UI مانع فراخوانی مستقیم نیست؛ AuthN/AuthZ، schema و idempotency داخل function لازم‌اند."},{"q":"PageProps در Next.js چه مزیتی دارد؟","options":["Runtime validation","type کردن params/searchParams از route literal","cache کردن صفحه","ساخت icon"],"correct":1,"explain":"PageProps helper generated route types می‌دهد؛ runtime query هنوز باید parse شود."},{"q":"کدام مورد درباره canonical درست است؟","options":["رتبه اول را تضمین می‌کند","URL ترجیحی duplicateها را پیشنهاد می‌دهد","جای redirect را همیشه می‌گیرد","فقط در JavaScript باید ساخته شود"],"correct":1,"explain":"Canonical hint قوی URL ترجیحی است و بهتر است در HTML source، sitemap و internal link هماهنگ باشد."},{"q":"Sitemap چه چیزی را تضمین نمی‌کند؟","options":["معرفی URL","استفاده از URL absolute","Index و ranking","قرارگیری در root"],"correct":2,"explain":"Sitemap discovery را کمک می‌کند اما index یا ranking را تضمین نمی‌کند."},{"q":"صفحه پیام «پیدا نشد» با status 200 چه نام دارد؟","options":["Hard redirect","Soft 404","Canonical page","PWA fallback"],"correct":1,"explain":"Soft 404 محتوای نبودن صفحه را با status موفق برمی‌گرداند و باید status واقعی اصلاح شود."},{"q":"Structured Data باید با چه چیزی منطبق باشد؟","options":["فقط keywordها","محتوای قابل مشاهده واقعی صفحه","داده مخفی دلخواه","Rating ساختگی"],"correct":1,"explain":"Markup misleading می‌تواند eligibility را از بین ببرد؛ فقط واقعیت قابل مشاهده را توصیف کنید."},{"q":"دو جزء فنی اصلی یک PWA چیست؟","options":["Redux و Router","Manifest و Service Worker","WebSocket و SSR","Tailwind و Vite"],"correct":1,"explain":"Manifest اطلاعات نصب و Service Worker قابلیت reliability/offline را فراهم می‌کند."},{"q":"برای asset hashدار کدام cache strategy مناسب‌تر است؟","options":["Network only","Cache first/immutable","No-store","POST replay"],"correct":1,"explain":"URL محتوامحور تغییر می‌کند و asset قدیمی با URL خودش immutable است."},{"q":"چرا sw.js نباید cache یک‌ساله داشته باشد؟","options":["چون JavaScript نیست","Browser باید update worker را سریع ببیند","SEO آن را index می‌کند","Icon خراب می‌شود"],"correct":1,"explain":"Worker قدیمی می‌تواند update و cache جدید را متوقف کند؛ must-revalidate مناسب است."},{"q":"skipWaiting خودکار چه ریسکی دارد؟","options":["کاهش SEO","مخلوط‌شدن نسخه Worker و tab باز","حذف manifest","غیرفعال‌شدن HTTPS"],"correct":1,"explain":"Client باز ممکن است با cache نسخه جدید ناسازگار شود؛ update flow کنترل‌شده بهتر است."},{"q":"navigator.onLine چه نوع سیگنالی است؟","options":["تضمین دسترسی اینترنت","فقط hint اتصال شبکه","وضعیت API server","مجوز PWA"],"correct":1,"explain":"ممکن است شبکه متصل ولی اینترنت/API قطع باشد؛ نتیجه request معیار اصلی است."},{"q":"در Vercel، متغیر VERCEL_PROJECT_PRODUCTION_URL چه می‌دهد؟","options":["Secret database","نام domain production پروژه","توکن deploy","نسخه Node"],"correct":1,"explain":"این system env در build/runtime production domain را ارائه می‌کند."},{"q":"بهترین روش اولیه برای Meta و SEO یک فصل چیست؟","options":["یک title مشترک برای همه","URL و metadata یکتای server-rendered","تغییر canonical با click","قرار دادن همه چیز در canvas"],"correct":1,"explain":"هر intent اصلی URL، title، description، canonical و content HTML مستقل نیاز دارد."},{"q":"کدام response نباید در Service Worker cache عمومی شود؟","options":["icon versioned","CSS hashدار","صفحه حساب شخصی","offline.html"],"correct":2,"explain":"داده شخصی و permission-sensitive خطر نشت و stale authorization دارد."}];
  const quizApp = $("#quiz-app");
  if (quizApp && Array.isArray(quizData) && quizData.length) {
    const qPosition = $("#quiz-position");
    const qScore = $("#quiz-score");
    const qProgress = $("#quiz-progress-bar");
    const qNumber = $("#quiz-number");
    const qQuestion = $("#quiz-question");
    const qOptions = $("#quiz-options");
    const qExplanation = $("#quiz-explanation");
    const qSubmit = $("#quiz-submit");
    const qNext = $("#quiz-next");
    const qRestart = $("#quiz-restart");
    const qCard = $(".quiz-card", quizApp);
    const qFinish = $("#quiz-finish");
    const qFinalText = $("#quiz-final-text");
    const qFinalAdvice = $("#quiz-final-advice");
    let quizIndex = 0;
    let quizScore = 0;
    let selected = null;
    let locked = false;

    function renderQuiz() {
      const item = quizData[quizIndex];
      selected = null;
      locked = false;
      qPosition.textContent = `سؤال ${quizIndex + 1} از ${quizData.length}`;
      qScore.textContent = `امتیاز: ${quizScore}`;
      qProgress.style.width = `${(quizIndex / quizData.length) * 100}%`;
      qNumber.textContent = String(quizIndex + 1).padStart(2, "0");
      qQuestion.innerHTML = item.q.replace(/`([^`]+)`/g, "<code>$1</code>");
      qOptions.innerHTML = "";
      item.options.forEach((option, index) => {
        const label = document.createElement("label");
        label.className = "quiz-option";
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "quiz-answer";
        input.value = String(index);
        const span = document.createElement("span");
        span.textContent = option;
        label.append(input, span);
        label.addEventListener("click", () => {
          if (locked) return;
          selected = index;
        });
        qOptions.append(label);
      });
      qExplanation.hidden = true;
      qExplanation.textContent = "";
      qSubmit.hidden = false;
      qNext.hidden = true;
      qCard.hidden = false;
      qFinish.hidden = true;
    }

    function submitQuiz() {
      if (locked) return;
      if (selected === null) {
        showToast("ابتدا یک گزینه را انتخاب کنید.");
        return;
      }
      locked = true;
      const item = quizData[quizIndex];
      const labels = $$(".quiz-option", qOptions);
      labels.forEach((label, index) => {
        const input = $("input", label);
        input.disabled = true;
        if (index === item.correct) label.classList.add("correct");
        if (index === selected && index !== item.correct) label.classList.add("wrong");
      });
      if (selected === item.correct) {
        quizScore += 1;
        qScore.textContent = `امتیاز: ${quizScore}`;
      }
      qExplanation.textContent = item.explain;
      qExplanation.hidden = false;
      qSubmit.hidden = true;
      qNext.hidden = false;
      qNext.textContent = quizIndex === quizData.length - 1 ? "نمایش نتیجه" : "سؤال بعد";
      qProgress.style.width = `${((quizIndex + 1) / quizData.length) * 100}%`;
    }

    function finishQuiz() {
      qCard.hidden = true;
      qFinish.hidden = false;
      const bestBefore = Number(safeGet(STORAGE.quizBest, "0")) || 0;
      const best = Math.max(bestBefore, quizScore);
      safeSet(STORAGE.quizBest, String(best));
      qFinalText.textContent = `امتیاز شما ${quizScore} از ${quizData.length} است. بهترین امتیاز ذخیره‌شده: ${best}.`;
      let advice = "";
      if (quizScore <= 20) advice = "مدل پایه را با فازهای زیربنا و هسته مسیر منعطف بازیابی کن.";
      else if (quizScore <= 33) advice = "Effect، TypeScript و Data Flow را هدفمند مرور کن.";
      else if (quizScore <= 43) advice = "برای سطح Mid آمادگی خوبی داری؛ تمرین Production و گفتاری را بیشتر کن.";
      else advice = "آمادگی مفهومی قوی است؛ تمرکز بعدی روی System Design و مثال‌های تجربه واقعی باشد.";
      qFinalAdvice.textContent = advice;
    }

    function restartQuiz() {
      quizIndex = 0;
      quizScore = 0;
      renderQuiz();
    }

    qSubmit.addEventListener("click", submitQuiz);
    qNext.addEventListener("click", () => {
      if (quizIndex >= quizData.length - 1) finishQuiz();
      else { quizIndex += 1; renderQuiz(); }
    });
    qRestart.addEventListener("click", restartQuiz);
    $("#quiz-finish-restart")?.addEventListener("click", restartQuiz);
    renderQuiz();
  }


  // Reading progress
  const readingProgressBar = $("#reading-progress-bar");
  let readingProgressFrame = 0;
  function updateReadingProgress() {
    readingProgressFrame = 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const percentage = Math.max(0, Math.min(100, (window.scrollY / max) * 100));
    if (readingProgressBar) readingProgressBar.style.width = `${percentage}%`;
  }
  function scheduleReadingProgress() {
    if (readingProgressFrame) return;
    readingProgressFrame = requestAnimationFrame(updateReadingProgress);
  }
  window.addEventListener("scroll", scheduleReadingProgress, { passive: true });
  window.addEventListener("resize", scheduleReadingProgress, { passive: true });
  updateReadingProgress();

  // Utilities
  $("#print-button")?.addEventListener("click", () => window.print());
  $$("[data-scroll-top]").forEach(button => button.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }));
  const backToTop = $("#back-to-top");
  window.addEventListener("scroll", () => {
    backToTop?.classList.toggle("visible", window.scrollY > 900);
  }, { passive: true });
  backToTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // Mark external links
  $$('a[target="_blank"]').forEach(link => {
    link.setAttribute("rel", "noopener noreferrer");
  });

  // Open hash target gracefully
  window.addEventListener("load", () => {
    if (!location.hash) return;
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    target?.scrollIntoView({ block: "start" });
  });
})();


