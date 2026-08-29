# محتویات ضروری بسته Front Mastery 1.1.0

بعد از Extract، ساختار اصلی زیر باید در ریشه پروژه دیده شود:

```text
front-mastery-production/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── workflows/
├── content/
│   └── course-map.json
├── docs/
│   ├── GETTING-STARTED-FA.md
│   ├── GETTING-STARTED-EN.md
│   ├── LOCALIZATION-RTL-LTR.md
│   ├── OFFLINE-EXPORT.md
│   └── TESTING-GUIDE-FA.md
├── qa/
├── scripts/
│   ├── generate-en.mjs
│   ├── export-offline.mjs
│   ├── export-pdf.mjs
│   ├── build.mjs
│   └── validate.mjs
├── site/
│   ├── en/                 # Landing + 110 lesson + 14 track routes
│   ├── learn/              # 110 Persian deep-dive lessons
│   ├── tracks/             # 14 Persian track pages
│   ├── downloads/          # Standalone HTML + PDF handbook
│   └── assets/
├── dist/                   # Generated production output
├── package.json
├── package-lock.json
├── README.md
├── README-EN.md
├── RELEASE-REPORT-FA.md
└── vercel.json
```

کنترل سریع:

```bash
npm ci
npm run check
npm run export:pdf
npm run preview
```

برای Release واقعی، `SITE_URL` را روی دامنه Production قرار دهید.
