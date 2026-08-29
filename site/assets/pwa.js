
(() => {
  "use strict";

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const storage = {
    palette: "front-mastery-palette-v1",
    surface: "front-mastery-surface-v1",
    font: "front-mastery-font-family-v1",
    density: "front-mastery-density-v1",
    focus: "front-mastery-focus-v1",
  };

  function get(key, fallback) {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  }
  function set(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }
  const isEnglish = () => root.lang === "en" || root.dataset.locale === "en";
  function notify(message) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 2600);
  }
  function applyChoice(attribute, value, selector, key) {
    root.dataset[attribute] = value;
    set(key, value);
    $$(selector).forEach(button => {
      const dataKey = Object.keys(button.dataset).find(name => name.endsWith("Choice"));
      button.setAttribute("aria-pressed", String(dataKey && button.dataset[dataKey] === value));
    });
  }

  // Extended production appearance presets. Buttons are injected once so every page
  // gets the same settings without duplicating markup across 100+ generated lessons.
  const paletteHost = $("[data-palette-choice=\"graphite\"]")?.parentElement;
  const addChoice = (host, attr, value, label, className = "") => {
    if (!host || host.querySelector(`[${attr}="${value}"]`)) return;
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute(attr, value);
    button.setAttribute("aria-pressed", "false");
    if (className) button.className = className;
    button.textContent = label;
    host.append(button);
  };
  addChoice(paletteHost, "data-palette-choice", "indigo", "نیلی", "palette-choice");
  addChoice(paletteHost, "data-palette-choice", "teal", "فیروزه‌ای", "palette-choice");
  addChoice(paletteHost, "data-palette-choice", "amber", "کهربایی", "palette-choice");
  addChoice(paletteHost, "data-palette-choice", "cyan", "آسمانی", "palette-choice");
  addChoice(paletteHost, "data-palette-choice", "mono", "تک‌رنگ", "palette-choice");

  const surfaceHost = $("[data-style-choice=\"minimal\"]")?.parentElement;
  addChoice(surfaceHost, "data-style-choice", "soft", "نرم");
  addChoice(surfaceHost, "data-style-choice", "contrast", "کنتراست بالا");

  const fontHost = $("[data-font-choice=\"system\"]")?.parentElement;
  addChoice(fontHost, "data-font-choice", "estedad", "استعداد");
  addChoice(fontHost, "data-font-choice", "naskh", "نسخ خوانا");
  addChoice(fontHost, "data-font-choice", "kufi", "کوفی مدرن");

  const validPalettes = ["violet", "ocean", "emerald", "sunset", "rose", "graphite", "indigo", "teal", "amber", "cyan", "mono"];
  const validSurfaces = ["glass", "paper", "minimal", "soft", "contrast"];
  const validFonts = ["iran", "vazir", "noto", "system", "estedad", "naskh", "kufi"];
  const validDensity = ["compact", "comfortable", "spacious"];

  let palette = get(storage.palette, "violet");
  let surface = get(storage.surface, "glass");
  let font = get(storage.font, "iran");
  let density = get(storage.density, "comfortable");
  let focus = get(storage.focus, "false") === "true";

  if (!validPalettes.includes(palette)) palette = "violet";
  if (!validSurfaces.includes(surface)) surface = "glass";
  if (!validFonts.includes(font)) font = "iran";
  if (!validDensity.includes(density)) density = "comfortable";

  applyChoice("palette", palette, "[data-palette-choice]", storage.palette);
  applyChoice("surfaceStyle", surface, "[data-style-choice]", storage.surface);
  applyChoice("font", font, "[data-font-choice]", storage.font);
  applyChoice("density", density, "[data-density-choice]", storage.density);
  root.dataset.focusMode = String(focus);
  const focusToggle = $("#focus-mode-toggle");
  if (focusToggle) focusToggle.checked = focus;

  $$('[data-palette-choice]').forEach(button => {
    button.addEventListener("click", () => {
      palette = button.dataset.paletteChoice;
      applyChoice("palette", palette, "[data-palette-choice]", storage.palette);
      updateThemeColor();
    });
  });
  $$('[data-style-choice]').forEach(button => {
    button.addEventListener("click", () => {
      surface = button.dataset.styleChoice;
      applyChoice("surfaceStyle", surface, "[data-style-choice]", storage.surface);
    });
  });
  $$('[data-font-choice]').forEach(button => {
    button.addEventListener("click", () => {
      font = button.dataset.fontChoice;
      applyChoice("font", font, "[data-font-choice]", storage.font);
    });
  });
  $$('[data-density-choice]').forEach(button => {
    button.addEventListener("click", () => {
      density = button.dataset.densityChoice;
      applyChoice("density", density, "[data-density-choice]", storage.density);
    });
  });
  focusToggle?.addEventListener("change", () => {
    focus = focusToggle.checked;
    root.dataset.focusMode = String(focus);
    set(storage.focus, String(focus));
    notify(isEnglish() ? (focus ? "Focus mode enabled." : "Focus mode disabled.") : (focus ? "حالت تمرکز فعال شد." : "حالت تمرکز غیرفعال شد."));
  });

  $("#settings-reset")?.addEventListener("click", () => {
    palette = "violet";
    surface = "glass";
    font = "iran";
    density = "comfortable";
    focus = false;
    applyChoice("palette", palette, "[data-palette-choice]", storage.palette);
    applyChoice("surfaceStyle", surface, "[data-style-choice]", storage.surface);
    applyChoice("font", font, "[data-font-choice]", storage.font);
    applyChoice("density", density, "[data-density-choice]", storage.density);
    root.dataset.focusMode = "false";
    if (focusToggle) focusToggle.checked = false;
    updateThemeColor();
  });

  const paletteColors = {
    violet: { light: "#6557e8", dark: "#0d111c" },
    ocean: { light: "#0877d1", dark: "#0b1421" },
    emerald: { light: "#087f5b", dark: "#091814" },
    sunset: { light: "#d65a2f", dark: "#1b100c" },
    rose: { light: "#c13f74", dark: "#1b0e15" },
    graphite: { light: "#45536b", dark: "#0d1118" },
    indigo: { light: "#4f46e5", dark: "#0c1024" },
    teal: { light: "#0f766e", dark: "#071a18" },
    amber: { light: "#b45309", dark: "#1b1207" },
    cyan: { light: "#0e7490", dark: "#07171c" },
    mono: { light: "#334155", dark: "#0b0f14" },
  };
  function updateThemeColor() {
    const theme = root.dataset.theme === "dark" ? "dark" : "light";
    const color = paletteColors[root.dataset.palette]?.[theme] ?? "#6557e8";
    $('meta[name="theme-color"]')?.setAttribute("content", color);
  }
  new MutationObserver(updateThemeColor).observe(root, {
    attributes: true,
    attributeFilter: ["data-theme", "data-palette"],
  });
  updateThemeColor();

  const network = $("#network-status");
  function updateNetwork() {
    const online = navigator.onLine;
    if (network) {
      network.dataset.online = String(online);
      network.textContent = isEnglish() ? (online ? "Online" : "Offline") : (online ? "آنلاین" : "آفلاین");
    }
    document.body.dataset.online = String(online);
    if (!online) notify(isEnglish() ? "You are offline; cached learning content remains available." : "اتصال قطع است؛ محتوای ذخیره‌شده همچنان در دسترس است.");
  }
  window.addEventListener("online", updateNetwork);
  window.addEventListener("offline", updateNetwork);
  updateNetwork();

  let installPrompt = null;
  const installButtons = [$("#install-app"), $("#hero-install")].filter(Boolean);
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    installButtons.forEach(button => { button.hidden = false; });
  });
  installButtons.forEach(button => {
    button.addEventListener("click", async () => {
      if (!installPrompt) {
        notify(isEnglish() ? "Direct install is unavailable here; use Add to Home Screen from the browser menu." : "نصب مستقیم در این مرورگر در دسترس نیست؛ از منوی مرورگر Add to Home Screen را انتخاب کنید.");
        return;
      }
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      installPrompt = null;
      installButtons.forEach(item => { item.hidden = true; });
      notify(isEnglish() ? (choice.outcome === "accepted" ? "App installed." : "Install cancelled.") : (choice.outcome === "accepted" ? "نسخه اپ نصب شد." : "نصب لغو شد."));
    });
  });
  window.addEventListener("appinstalled", () => {
    root.dataset.installed = "true";
    installButtons.forEach(button => { button.hidden = true; });
    notify(isEnglish() ? "Front Mastery was added to your device." : "Front Mastery به دستگاه اضافه شد.");
  });
  if (window.matchMedia?.("(display-mode: standalone)").matches || navigator.standalone) {
    root.dataset.installed = "true";
  }

  const updateButton = $("#update-app");
  let waitingRegistration = null;
  function exposeUpdate(registration) {
    waitingRegistration = registration;
    if (updateButton) updateButton.hidden = false;
    notify(isEnglish() ? "A new course version is ready." : "نسخه تازه دوره آماده است.");
  }
  updateButton?.addEventListener("click", () => {
    waitingRegistration?.waiting?.postMessage({ type: "SKIP_WAITING" });
  });

  const canRegister = "serviceWorker" in navigator &&
    (location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(location.hostname));

  if (canRegister) {
    window.addEventListener("load", () => {
      sessionStorage.removeItem("front-mastery-sw-reloaded");
    }, { once: true });
    window.addEventListener("load", async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        if (registration.waiting && navigator.serviceWorker.controller) {
          exposeUpdate(registration);
        }
        registration.addEventListener("updatefound", () => {
          const worker = registration.installing;
          worker?.addEventListener("statechange", () => {
            if (worker.state === "installed" && navigator.serviceWorker.controller) {
              exposeUpdate(registration);
            }
          });
        });
      } catch (error) {
        console.warn("Service Worker registration failed", error);
      }
    });

    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (sessionStorage.getItem("front-mastery-sw-reloaded")) return;
      sessionStorage.setItem("front-mastery-sw-reloaded", "1");
      location.reload();
    });
  }
})();
