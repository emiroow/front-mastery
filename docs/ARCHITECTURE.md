# Front Mastery Architecture

## Goals

- Static HTML as the crawlable source of truth
- Independent URL for every lesson
- Zero runtime framework dependency
- Fast local development and deterministic build
- RTL, accessibility and offline-first reading

## Flow

```text
content/course-map.json ─┐
site/learn/*              ├─ npm run sync / validate
site/assets/*             ┘
             ↓
      scripts/build.mjs
             ↓
 dist/ + hashed CSS/JS + canonical token replacement
             ↓
            Vercel
```

## Boundaries

- `content/`: curriculum metadata
- `site/`: editable source served in Dev mode
- `scripts/`: build and quality gates
- `dist/`: generated deployment artifact
- `qa/`: machine-readable evidence

## Cache model

- HTML: network/revalidate
- Hashed CSS/JS: immutable
- Images/icons: long-lived
- `sw.js`: no-cache
- Runtime navigation: network first with cached fallback

## SEO model

Every indexable lesson has one H1, unique title/description/canonical, Open Graph, JSON-LD and breadcrumb data. `/reference/` is `noindex,follow` to avoid duplicate content.
