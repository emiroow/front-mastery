# راهنمای انتشار Front Mastery روی GitHub و Vercel

## ۱. بررسی محلی

```bash
npm install
npm run check
npm run preview
```

آدرس Preview:

```text
http://localhost:4173
```

قبل از انتشار، صفحه اصلی، حداقل یک فصل از هر مسیر، جست‌وجو، تم، مودال تنظیمات و حالت موبایل را بررسی کنید.

## ۲. آماده‌سازی GitHub

```bash
git init
git add .
git commit -m "release: Front Mastery 1.0.0"
git branch -M main
git remote add origin https://github.com/emiroow/front-mastery.git
git push -u origin main
```

فایل `dist/` عمداً در `.gitignore` است؛ Vercel آن را هنگام Build می‌سازد.

## ۳. Import در Vercel

1. در Vercel گزینه **Add New → Project** را انتخاب کنید.
2. مخزن `emiroow/front-mastery` را Import کنید.
3. تنظیمات زیر را قرار دهید:

```text
Framework Preset: Other
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

4. در Environment Variables مقدار زیر را اضافه کنید:

```text
SITE_URL=https://your-final-domain.com
```

در Preview Deployment می‌توان SITE_URL را خالی گذاشت؛ Build از متغیرهای سیستمی Vercel استفاده می‌کند. برای Production و دامنه سفارشی، مقدار صریح پایدارتر است.

## ۴. اتصال دامنه

پس از افزودن دامنه سفارشی:

- `SITE_URL` را دقیقاً روی دامنه canonical قرار دهید.
- Build جدید اجرا کنید.
- source صفحه را باز کنید و canonical، Open Graph و JSON-LD را بررسی کنید.
- آدرس‌های زیر باید ۲۰۰ باشند:

```text
/
/sitemap.xml
/robots.txt
/manifest.webmanifest
/sw.js
/tracks/javascript/
/tracks/nextjs/
```

## ۵. Google Search Console

1. Property دامنه را تأیید کنید.
2. Sitemap را ثبت کنید:

```text
https://your-domain.com/sitemap.xml
```

3. صفحه اصلی و چند فصل مهم را با URL Inspection بررسی کنید.
4. گزارش‌های Indexing، Core Web Vitals و Rich Results را پایش کنید.

Sitemap و structured data فقط discovery و درک محتوا را کمک می‌کنند؛ index یا رتبه قطعی ایجاد نمی‌کنند.

## ۶. PWA

- انتشار باید HTTPS باشد.
- `sw.js` با `Cache-Control: no-cache, no-store, must-revalidate` سرو می‌شود.
- assetهای hashدار یک سال immutable هستند.
- HTML با revalidation منتشر می‌شود.
- بعد از Deploy، DevTools → Application را برای Manifest و Service Worker بررسی کنید.

## ۷. Rollback

در Vercel از Deployment سالم قبلی Promote/Rollback کنید. اگر Build جدید schema یا URL را تغییر می‌دهد، ابتدا backward compatibility را حفظ کنید.

## ۸. دستورات نگهداری

```bash
npm run sync
npm run validate
npm run build
npm run validate:dist
```

گزارش‌ها در `qa/` نوشته می‌شوند.
