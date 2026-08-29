# Security Policy

## گزارش آسیب‌پذیری

آسیب‌پذیری امنیتی را در Issue عمومی منتشر نکنید. از طریق GitHub Security Advisory مخزن یا کانال خصوصی مالک `@emiroow` گزارش کنید.

در گزارش این موارد را قرار دهید:

- نسخه یا commit
- مسیر بازتولید
- اثر و سطح دسترسی لازم
- PoC حداقلی بدون داده واقعی کاربران
- پیشنهاد اصلاح، در صورت وجود

## دامنه

موارد زیر امنیتی محسوب می‌شوند:

- XSS یا تزریق HTML/Script
- Service Worker cache poisoning
- open redirect یا canonical injection
- افشای secret در Build
- dependency supply-chain issue
- شکستن مرز origin یا cache شخصی

این پروژه فعلاً محتوای عمومی و Static است و احراز هویت یا داده شخصی ندارد. هر تغییر آینده در این حوزه باید threat model و بازبینی امنیتی جدا داشته باشد.
