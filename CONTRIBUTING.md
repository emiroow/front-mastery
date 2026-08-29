# مشارکت در Front Mastery

از گزارش خطای فنی، اصلاح محتوای آموزشی، مثال بهتر و بهبود دسترس‌پذیری استقبال می‌شود.

## قبل از Pull Request

```bash
npm install
npm run check
```

## قواعد محتوا

- ادعاهای نسخه‌محور باید به مستند رسمی یا release note متکی باشند.
- ابتدا مدل ذهنی، سپس API و در پایان trade-off و تمرین توضیح داده شود.
- متن فارسی RTL و کد/URL با جهت LTR باشد.
- مثال نباید secret، credential یا داده شخصی داشته باشد.
- فصل جدید باید عنوان، description، track، level، tags و URL مستقل داشته باشد.
- تغییر metadata باید با `content/course-map.json` همگام شود.

## Commit

نمونه‌ها:

```text
content: deepen CSS container query lesson
fix: restore scroll in study settings dialog
seo: update lesson structured data
pwa: tighten runtime cache policy
```

## Pull Request

در توضیح PR این موارد را بنویسید:

- مسئله و دلیل تغییر
- صفحات و مسیرهای درگیر
- تست‌های اجراشده
- screenshot قبل/بعد برای UI
- اثر احتمالی روی SEO، PWA یا accessibility
