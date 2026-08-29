# Front Mastery

<div dir="rtl">

**مرجع جامع، دو‌زبانه فارسی/انگلیسی، RTL/LTR و پروژه‌محور مهندسی Frontend**؛ از HTML، CSS، Tailwind CSS و JavaScript تا TypeScript، React، Next.js، SEO، PWA، معماری، بازار کار و مصاحبه.

این مخزن نسخه Production و قابل انتشار Front Mastery است. وب‌سایت به‌صورت Static Multi-page ساخته می‌شود، حالت توسعه با Live Reload دارد، روی Vercel قابل استقرار است و بدون Framework runtime نیز اجرا می‌شود.

- [گزارش انتشار و کنترل کیفیت](./RELEASE-REPORT-FA.md)
- [ساختار و محتویات ضروری بسته](./ARCHIVE-CONTENTS.md)
- گزارش مرورگر قبلی در `qa/browser-qa-1.0.0.json` صرفاً سابقه نسخه 1.0 است؛ Quality Gate فعلی با `npm run check` تولید می‌شود.

[![CI](https://github.com/emiroow/front-mastery/actions/workflows/ci.yml/badge.svg)](https://github.com/emiroow/front-mastery/actions/workflows/ci.yml)
[![Node](https://img.shields.io/badge/Node-%3E%3D20.11-339933?logo=node.js&logoColor=white)](./package.json)
[![PWA](https://img.shields.io/badge/PWA-ready-6557e8)](./docs/PWA-CHECKLIST-FA.md)
[![RTL](https://img.shields.io/badge/RTL-Persian-00a99a)](./site/index.html)

![Front Mastery](./site/og/front-mastery-cover.png)

## ویژگی‌های اصلی

- 110 فصل مستقل در 14 مسیر آموزشی.
- JavaScript و Next.js به‌عنوان مسیرهای مستقل، نه زیرمجموعه مبهم React.
- آموزش عمیق HTML، CSS و Tailwind CSS از پایه تا Production.
- React 19.2، TypeScript 7، معماری Frontend، API، WebSocket، تست، امنیت و Performance.
- SEO فنی: URL مستقل، canonical، metadata، Open Graph، JSON-LD، robots و sitemap.
- PWA واقعی: manifest، service worker، offline fallback، cache versioning و update flow.
- 600 سؤال تخصصی ثبت‌شده در فصل‌های مصاحبه (بانک اصلی 480 سؤال + چهار مجموعه 30 سؤالی)، از Junior تا Staff/Lead.
- آموزش GitHub، Portfolio و فعالیت حرفه‌ای در LinkedIn برای Frontend Developer.
- تم روشن/تیره/سیستم، 11 پالت، 5 سبک رابط، 7 preset فونت، تراکم و اندازه فونت قابل تنظیم.
- ذخیره پیشرفت مطالعه، جست‌وجوی سراسری، کپی کد و نسخه تک‌صفحه‌ای چاپ.
- UI دو‌جهته واقعی: فارسی RTL و انگلیسی LTR، Responsive برای موبایل، تبلت و دسکتاپ.
- دانلود آفلاین تک‌فایل HTML و کتابچه PDF، به‌همراه Print هر فصل.
- اعتبار سازنده در footer، metadata و structured data: [@emiroow](https://github.com/emiroow).

## شروع سریع

```bash
npm ci
npm run check
npm run dev
```

سایت توسعه روی آدرس زیر اجرا می‌شود:

```text
http://localhost:5173
```

حالت Dev از Live Reload داخلی استفاده می‌کند و dependency اجرایی اضافه ندارد.

## Build و Preview

```bash
npm run check
npm run preview
```

`npm run check` این مراحل را اجرا می‌کند:

1. همگام‌سازی Search Index با `content/course-map.json`
2. تولید 110 مسیر انگلیسی Lesson و 14 مسیر انگلیسی Track با canonical/hreflang مستقل
3. تولید مجدد Standalone HTML آفلاین FA/EN
4. Build نسخه Production و Asset hashing در `dist/`
5. اعتبارسنجی Source و سپس اعتبارسنجی `dist/`

برای Build جداگانه:

```bash
SITE_URL=https://your-domain.com npm run build
npm run preview
```

## انتشار روی Vercel

| تنظیم | مقدار |
|---|---|
| Framework Preset | Other |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Node.js | 22 یا حداقل 20.11 |
| Environment Variable | `SITE_URL=https://your-domain.com` |

راهنمای کامل: [README-DEPLOY-FA.md](./README-DEPLOY-FA.md)

## مسیرهای آموزشی

| مسیر | فصل | دامنه |
|---|---:|---|
| شروع و نقشه راه | 2 | روش استفاده، برنامه منعطف، پروژه محوری و معیار عبور از هر سطح. |
| HTML | 6 | از ساختار سند و Semantic HTML تا فرم، Media، Accessibility، SEO و صفحات Production. |
| CSS | 7 | Cascade، Layout، Flexbox، Grid، Responsive، معماری CSS، Motion و Debugging حرفه‌ای. |
| Tailwind CSS | 6 | Tailwind CSS 4، Theme Variables، Variantها، Design System و استفاده اصولی در React و Next.js. |
| JavaScript | 9 | زبان، Runtime، Object Model، Async، DOM، Web API، Module، Performance و Security. |
| TypeScript | 5 | TypeScript 7، مدل‌سازی Domain، Generic، React Types، Runtime Validation و مقیاس سازمانی. |
| React | 16 | مدل ذهنی، State، تمام Hookها، معماری Component، Concurrent UI و React 19.2. |
| Next.js | 13 | App Router، RSC، Cache، Mutation، Auth، SEO، تست، i18n و استقرار Production. |
| مهندسی Frontend | 22 | API، State، تست، امنیت، Performance، معماری، WebSocket، Monorepo و عملیات Production. |
| SEO | 3 | Crawl، Index، Intent، Technical SEO، Metadata، Structured Data و Core Web Vitals. |
| PWA | 3 | Manifest، Service Worker، Cache Strategy، Update، Offline UX و انتشار روی Vercel. |
| بازار کار و برند حرفه‌ای | 5 | رزومه، Portfolio، GitHub، LinkedIn، شبکه‌سازی و مسیر استخدام ایران و بین‌المللی. |
| مصاحبه و System Design | 10 | سؤال‌های سطح‌بندی‌شده، Live Coding، Debugging، Behavioral و Frontend System Design. |
| مرجع و منابع | 3 | واژه‌نامه، Cheat Sheet، منابع رسمی و مسیر ادامه یادگیری. |

## ساختار مخزن

```text
front-mastery/
├── .github/                 # CI، Issue و Pull Request templates
├── content/
│   └── course-map.json      # نقشه و metadata تمام فصل‌ها
├── docs/                    # معماری، راهنمای محتوا، SEO، PWA و QA
├── qa/                      # گزارش‌های اعتبارسنجی و مرورگر
├── scripts/
│   ├── dev.mjs              # Dev server + Live Reload
│   ├── build.mjs            # Static production build + content hashing
│   ├── serve.mjs            # Preview server
│   ├── sync-content.mjs     # همگام‌سازی index جست‌وجو
│   └── validate.mjs         # Quality gate بدون dependency خارجی
├── site/                    # Source قابل ویرایش سایت
│   ├── en/                  # Landing + مسیرهای Static انگلیسی
│   ├── learn/               # صفحات مستقل و عمیق فارسی
│   ├── tracks/              # Landing فارسی هر مسیر
│   ├── downloads/           # HTML مستقل + PDF فشرده
│   ├── assets/              # CSS و JavaScript
│   ├── icons/               # لوگو و آیکون PWA
│   ├── og/                  # تصویر Open Graph
│   ├── manifest.webmanifest
│   ├── sw.js
│   ├── sitemap.xml
│   └── index.html
├── dist/                    # خروجی تولیدشده؛ در Git ignore است
├── package.json
└── vercel.json
```

## ویرایش محتوا

1. صفحه فصل را در `site/learn/<slug>/index.html` اصلاح کنید.
2. metadata همان فصل را در `content/course-map.json` به‌روزرسانی کنید.
3. دستور زیر را اجرا کنید:

```bash
npm run check
```

قواعد نگارش و ساخت فصل جدید در [docs/CONTENT-GUIDE-FA.md](./docs/CONTENT-GUIDE-FA.md) قرار دارد.

راهنمای توسعه: [فارسی](./docs/GETTING-STARTED-FA.md) · [English](./docs/GETTING-STARTED-EN.md) · [RTL/LTR](./docs/LOCALIZATION-RTL-LTR.md) · [Offline export](./docs/OFFLINE-EXPORT.md)

## SEO

Front Mastery زیرساخت فنی لازم برای crawl و index را فراهم می‌کند، اما **هیچ پروژه‌ای نمی‌تواند رتبه یا نمایش قطعی در Google را تضمین کند**. پس از انتشار:

- دامنه نهایی را در `SITE_URL` قرار دهید.
- Property دامنه را در Google Search Console تأیید کنید.
- `https://your-domain.com/sitemap.xml` را ثبت کنید.
- خطاهای Coverage، Core Web Vitals و Rich Results را پایش کنید.
- محتوای هر فصل را به‌روز، منحصربه‌فرد و مبتنی بر intent نگه دارید.

چک‌لیست: [docs/SEO-CHECKLIST-FA.md](./docs/SEO-CHECKLIST-FA.md)

## PWA

Service Worker فقط درخواست‌های GET و same-origin را cache می‌کند، صفحات شخصی/احراز هویت‌شده در این سایت وجود ندارند و HTML با Network-first مدیریت می‌شود. فایل `sw.js` باید همیشه با `no-cache` منتشر شود.

چک‌لیست: [docs/PWA-CHECKLIST-FA.md](./docs/PWA-CHECKLIST-FA.md)

## فونت فارسی

ترتیب فونت:

```css
IRANYekan, IRANSansX, Estedad, Vazirmatn, Noto Sans Arabic, Noto Naskh Arabic, Noto Kufi Arabic, Tahoma, system-ui
```

فایل تجاری ایران‌یکان یا ایران‌سنس در مخزن توزیع نشده است. پریست‌های Estedad، Vazirmatn، Noto Sans/Naskh/Kufi در حالت آنلاین از Web Font استاندارد استفاده می‌کنند و نسخه آفلاین به fallback امن سیستمی برمی‌گردد.

## اعتبار سازنده

Front Mastery توسط [@emiroow](https://github.com/emiroow) طراحی و توسعه داده شده است. اعتبار سازنده به‌شکل ظریف در footer و به‌صورت ماشین‌خوان در metadata و JSON-LD ثبت شده است.

## مجوز

- کد نرم‌افزار: [MIT](./LICENSE)
- متن، تمرین‌ها و محتوای آموزشی: [CONTENT-LICENSE.md](./CONTENT-LICENSE.md)

## مشارکت و امنیت

- [CONTRIBUTING.md](./CONTRIBUTING.md)
- [SECURITY.md](./SECURITY.md)
- [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md)

</div>
