# Offline HTML and PDF export

## Standalone HTML
```bash
npm run export:offline
```
Generates `site/downloads/front-mastery-offline.html`. It embeds the curriculum and CSS into one file and includes FA/EN navigation, an English production companion per chapter, the full Persian long-form reference, local search, chapter anchors, interview expansion, and browser print support.

## PDF handbook
```bash
npm run export:pdf
```
The script regenerates the offline HTML and creates a compact 110-lesson PDF handbook. It prefers WeasyPrint when available and otherwise falls back to Chromium. Set `WEASYPRINT_BIN` or `CHROMIUM_BIN` when needed. The standalone HTML remains the complete deep-reference edition and can also be printed to a full PDF from the browser.

## Production
`npm run build` always regenerates the standalone HTML before copying the site to `dist/`. The pre-generated PDF is kept in `site/downloads/` so the deployed download link is deterministic.
