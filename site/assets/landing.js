(() => {
  "use strict";
  const normalize = value => String(value ?? "")
    .toLocaleLowerCase("fa")
    .replaceAll("ي", "ی").replaceAll("ك", "ک")
    .replace(/\s+/g, " ").trim();
  const isEnglish = () => document.documentElement.lang === "en" || new URL(location.href).searchParams.get("lang") === "en";
  const input = document.querySelector("#landing-search");
  const cards = Array.from(document.querySelectorAll(".curriculum-card"));
  const count = document.querySelector("#landing-result-count");
  const empty = document.querySelector("#landing-empty");
  function apply() {
    const query = normalize(input?.value);
    let visible = 0;
    for (const card of cards) {
      const show = !query || normalize(card.dataset.searchText).includes(query);
      card.hidden = !show;
      if (show) visible += 1;
    }
    if (count) count.textContent = isEnglish() ? `${visible} lessons` : `${visible} فصل`;
    if (empty) empty.hidden = visible > 0;
  }
  input?.addEventListener("input", apply);
  apply();

  let catalog = [];
  try { catalog = JSON.parse(document.querySelector("#fm-catalog-data")?.textContent || "[]"); } catch {}
  let progress = {};
  try { progress = JSON.parse(localStorage.getItem("front-mastery-progress-v1") || "{}") || {}; } catch {}
  const doneCount = catalog.filter(item => progress[`section-${item.slug}`]).length;
  const resume = catalog.find(item => !progress[`section-${item.slug}`]) || catalog.at(-1);
  const completedText = document.querySelector("#landing-progress-text");
  if (completedText) completedText.textContent = isEnglish() ? `${doneCount} of ${catalog.length} lessons completed` : `${doneCount} از ${catalog.length} فصل مطالعه شده`;
  const resumeLink = document.querySelector("#resume-learning");
  const resumeTitle = document.querySelector("#resume-title");
  if (resumeLink && resume) resumeLink.href = resume.url;
  if (resumeTitle && resume) resumeTitle.textContent = resume.title;
  cards.forEach(card => card.classList.toggle("is-complete", Boolean(progress[`section-${card.dataset.sectionId}`])));
})();
