# Front Mastery developer setup

## Requirements
- Node.js 22 recommended; see `package.json` for the minimum supported version.
- npm is sufficient. The site intentionally has no runtime framework dependency.

## Bootstrap
```bash
git clone https://github.com/emiroow/front-mastery.git
cd front-mastery
npm ci
npm run check
npm run dev
```
Development runs on `http://localhost:5173`.

## Repository workflow
- Lesson source: `site/learn/<slug>/index.html`
- Curriculum metadata: `content/course-map.json`
- Shared UI: `site/assets/course.css`
- Shared behavior: `site/assets/front.js`, `course.js`, `pwa.js`
- Production output: `dist/`

## Exports
```bash
npm run export:offline
npm run export:pdf
npm run build
```
Run `npm run check` before every pull request. UI changes must be reviewed in Persian/RTL and English/LTR, keyboard navigation, and responsive layouts.
