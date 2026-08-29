# Bilingual and bidirectional UI contract

Front Mastery supports Persian (`fa`, RTL) and English (`en`, LTR). The production build generates `/en/learn/<slug>/` and `/en/tracks/<track>/` static routes so English SEO does not depend on a query parameter or client-side rendering.

## Rules
- Locale changes both `lang` and `dir` on `<html>`; direction is not a cosmetic class.
- Shared layout uses CSS logical properties where direction matters.
- Email, URL, code, telephone and many numeric inputs may remain LTR inside Persian pages.
- Component placement (drawer, icon, breadcrumb, previous/next) must be direction-aware.
- New components must be tested at desktop and mobile widths in both locales.
- The English mode provides English navigation, static English canonical routes, lesson framing, outcomes, production checklist and interview drill while preserving the deep Persian long-form reference as a bilingual deep-dive section.

## QA matrix
| Case | Persian | English |
|---|---|---|
| document | `lang=fa dir=rtl` | `lang=en dir=ltr` |
| sidebar | right | left |
| text flow | RTL | LTR |
| code/URL | LTR | LTR |
| next/previous | logical | logical |
| focus/keyboard | required | required |
