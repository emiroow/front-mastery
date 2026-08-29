# راه‌اندازی Front Mastery برای برنامه‌نویس

## پیش‌نیاز
- Node.js 22 پیشنهاد می‌شود؛ حداقل نسخه پشتیبانی‌شده در `package.json` ثبت شده است.
- npm همراه Node کافی است؛ پروژه runtime framework dependency ندارد.

## شروع
```bash
git clone https://github.com/emiroow/front-mastery.git
cd front-mastery
npm ci
npm run check
npm run dev
```
سایت توسعه روی `http://localhost:5173` اجرا می‌شود.

## جریان تغییر
1. محتوای فصل: `site/learn/<slug>/index.html`
2. metadata فصل: `content/course-map.json`
3. style مشترک: `site/assets/course.css`
4. behavior مشترک: `site/assets/front.js`, `course.js`, `pwa.js`
5. در پایان: `npm run check`

## خروجی‌ها
```bash
npm run build          # dist/
npm run export:offline # HTML تک‌فایل
npm run export:pdf     # PDF با Chromium
```

## Pull Request
PR باید هدف، ریسک، نتیجه `npm run check`، و برای تغییر UI تصویر دسکتاپ/موبایل و بررسی فارسی RTL + انگلیسی LTR را داشته باشد.
