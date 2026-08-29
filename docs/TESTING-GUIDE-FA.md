# راهنمای تست Frontend در Front Mastery

مدل پیشنهادی: Static checks → Unit → Component/Integration → Contract → E2E → Visual/A11y.

- Vitest برای unit و integration سریع.
- Testing Library برای رفتار قابل مشاهده کاربر.
- MSW برای mock کردن مرز network به‌جای mock کردن implementation داخلی.
- Playwright برای مسیرهای حیاتی و چندمرورگری.
- axe + keyboard/manual review برای Accessibility.
- Visual regression برای Design System و stateهای پرتکرار UI.

قاعده پروژه: Coverage هدف نیست؛ هر تست باید یک ریسک واقعی را کاهش دهد. برای flowهای حساس success، failure و edge/permission state را پوشش بده.
