# گزارش انتشار Front Mastery 1.1.0

تاریخ انتشار: 2026-08-29  
سازنده و نگهدارنده: [@emiroow](https://github.com/emiroow)

## وضعیت تحویل

این نسخه، بسته Production و دو‌زبانه Front Mastery است. Source فارسی به‌عنوان مرجع عمیق نگهداری می‌شود و Build برای 110 فصل و 14 Track، مسیرهای Static انگلیسی مستقل نیز تولید می‌کند. رابط فارسی RTL و رابط انگلیسی LTR است و خروجی `dist/` برای انتشار Static/Vercel آماده می‌شود.

## دامنه محتوا

- 110 فصل مستقل در 14 مسیر آموزشی.
- 110 مسیر Static انگلیسی فصل + 14 مسیر Static انگلیسی Track.
- 251 صفحه Indexable با canonical یکتا و hreflang فارسی/انگلیسی.
- 600 سؤال تخصصی مصاحبه: بانک اصلی 480 سؤال + چهار مجموعه 30 سؤالی.
- آموزش عمیق HTML، CSS، Tailwind، JavaScript، TypeScript، React، Next.js، SEO، PWA و مهندسی Frontend.
- فصل‌های Production برای Setup/Tooling، Architecture، Testing، Package Ecosystem، State/Data، Forms، Security، Accessibility، Realtime/Offline، Performance و Operations.
- پوشش UI ecosystem شامل shadcn/ui، Radix، React Aria/Base UI، MUI، Chakra، Mantine، Ant Design و الگوهای Headless.
- پوشش TanStack Query، Zustand، Redux Toolkit، Jotai/XState، React Hook Form، Zod و ابزارهای رایج Frontend.
- Roadmap آموزشی و Roadmap سطحی Junior، Mid، Senior و Staff/Lead.

## UI/UX و شخصی‌سازی

- RTL واقعی در فارسی و LTR واقعی در انگلیسی.
- 11 پالت رنگی، Light/Dark/System و 5 سبک سطح/رابط.
- 7 preset فونت؛ شامل Estedad، Vazirmatn و خانواده‌های Noto Arabic با fallback امن.
- Sidebar، Track navigation، جست‌وجوی سراسری، On-this-page TOC، Progress و Focus mode.
- Download hub برای HTML آفلاین، PDF فشرده و Print فصل فعلی.
- فیلتر بانک مصاحبه براساس Query و سطح Junior/Mid/Senior/Staff.
- Responsive layout برای Mobile/Tablet/Desktop و رعایت code/URL/email به‌صورت LTR در زمینه RTL.

## خروجی آفلاین

- `site/downloads/front-mastery-offline.html`: فایل تک‌فایل حدود 2 MB شامل تمام 110 فصل، فهرست، جست‌وجو، FA/EN navigation و Print/Save as PDF.
- `site/downloads/front-mastery-handbook.pdf`: کتابچه فشرده 57 صفحه‌ای برای Roadmap و مرور سریع.
- برای PDF عمیق و کامل، Standalone HTML را در Browser باز کنید و `Print → Save as PDF` بگیرید؛ متن کامل فصل‌ها و بانک مصاحبه حفظ می‌شود.

## کنترل کیفیت Source و Build

آخرین اجرای موفق `npm run check` در تاریخ 2026-08-29:

| کنترل | نتیجه |
|---|---:|
| صفحات HTML | 255 |
| فایل‌های JavaScript اعتبارسنجی‌شده | 5 |
| فایل CSS اصلی | 1 |
| فصل‌ها | 110 |
| مسیرها | 14 |
| پیوند/Reference بررسی‌شده | 16,206 |
| شناسه‌های بررسی‌شده | 10,471 |
| صفحات Indexable | 251 |
| خطای Source Validator | 0 |
| هشدار Source Validator | 0 |
| خطای Dist Validator | 0 |
| هشدار Dist Validator | 0 |

Quality Gate موارد زیر را بررسی می‌کند:

- لینک‌های داخلی و مقصد واقعی آن‌ها.
- IDهای تکراری.
- `lang/dir` معتبر برای FA/EN.
- title، canonical، robots و metadata صفحات Indexable.
- canonical یکتا و JSON-LD معتبر.
- Syntax تمام JavaScriptهای منتشرشده.
- تطابق `course-map.json` با 110 فصل و 14 Track مرجع.
- Sitemap دو‌زبانه، Search Index، PWA assets و Build tokenها.
- اعتبارسنجی مجدد Source و `dist/` پس از Build.

## وضعیت آزمون مرورگر

فایل `qa/browser-qa-1.0.0.json` مربوط به QA مرورگر نسخه 1.0.0 است و به‌عنوان سابقه نگهداری شده؛ برای نسخه 1.1.0 به‌عنوان گزارش مرورگر جاری ادعا نمی‌شود. Gate جاری و قابل بازتولید این نسخه `npm run check` است. قبل از Release عمومی توصیه می‌شود سناریوهای Playwright موجود/سازمانی روی Browser matrix پروژه اجرا شوند.

## Development

```bash
npm ci
npm run check
npm run dev
```

آدرس پیش‌فرض Development:

```text
http://localhost:5173
```

## Production Build

```bash
SITE_URL=https://your-domain.com npm run check
npm run preview
```

`SITE_URL` باید برای Release واقعی روی دامنه نهایی تنظیم شود. در Preview محلی، fallback برابر `http://localhost:4173` است.

## SEO و PWA

- مسیر مستقل FA و EN برای تمام Lessonها و Trackها.
- canonical یکتا + `hreflang=fa/en/x-default`.
- Metadata، Open Graph و JSON-LD.
- `robots.txt`، Sitemap، Atom feed، `llms.txt` و `humans.txt`.
- Manifest، Service Worker، Offline fallback و Update flow.
- Header مناسب برای `sw.js` و Static deployment.

این زیرساخت Crawl/Index را آماده می‌کند؛ رتبه یا نمایش قطعی در موتور جست‌وجو قابل تضمین نیست.
