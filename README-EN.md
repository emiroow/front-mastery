# Front Mastery

A production-oriented **bilingual Persian/English frontend engineering handbook** with true RTL/LTR layout, 110 lessons across 14 tracks, offline exports, PWA/SEO infrastructure, and interview preparation from junior to staff level.

## Highlights
- Persian RTL + English LTR navigation, plus static English routes for all 110 lessons and all 14 tracks.
- HTML, CSS, Tailwind, JavaScript, TypeScript, React, Next.js, engineering, SEO, PWA, career, interview, and reference tracks.
- 600 dedicated interview Q&A items across the interview collections.
- Production chapters for architecture, API contracts, TanStack Query, Zustand/Redux, forms, testing, security, accessibility, realtime/offline, performance, deployment, and observability.
- UI ecosystem guidance covering shadcn/ui, Radix, MUI, Chakra, Mantine, Ant Design and headless primitives.
- 11 color palettes, 5 surface styles, typography/density controls, light/dark/system theme.
- Bilingual single-file offline HTML plus a condensed 110-chapter PDF handbook; print the HTML for the full deep PDF edition.
- Static production build, SEO metadata/structured data, PWA and GitHub CI.

## Developer setup
```bash
npm ci
npm run check
npm run dev
```
Open `http://localhost:5173`.

## Production and offline exports
```bash
SITE_URL=https://your-domain.com npm run build
npm run export:offline
npm run export:pdf
npm run preview
```

See `docs/GETTING-STARTED-EN.md`, `docs/LOCALIZATION-RTL-LTR.md` and `docs/OFFLINE-EXPORT.md` for the repository contract.

## Repository layout
- `content/course-map.json`: curriculum metadata.
- `site/learn/`: lesson source pages.
- `site/assets/`: shared UI and behavior.
- `site/en/`: English landing.
- `site/downloads/`: offline HTML and PDF editions.
- `scripts/`: sync, validation, build and export tools.
- `docs/`: contribution, localization, testing, SEO/PWA and developer guides.
- `dist/`: generated production output.

## Quality gate
`npm run check` synchronizes the search index, regenerates offline HTML, validates source, creates a hashed production build, and validates the final output.

Created and maintained by [emiroow](https://github.com/emiroow).
