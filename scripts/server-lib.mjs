import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";

const MIME = new Map([
  [".html","text/html; charset=utf-8"],[".css","text/css; charset=utf-8"],[".js","text/javascript; charset=utf-8"],
  [".json","application/json; charset=utf-8"],[".webmanifest","application/manifest+json; charset=utf-8"],
  [".xml","application/xml; charset=utf-8"],[".txt","text/plain; charset=utf-8"],[".svg","image/svg+xml"],
  [".png","image/png"],[".jpg","image/jpeg"],[".jpeg","image/jpeg"],[".webp","image/webp"],[".ico","image/x-icon"],
  [".woff2","font/woff2"],[".map","application/json; charset=utf-8"]
]);
export function contentType(path) { return MIME.get(extname(path).toLowerCase()) || "application/octet-stream"; }
export function safePath(root, pathname) {
  let clean;
  try { clean = decodeURIComponent(pathname.split("?")[0]); } catch { clean = pathname; }
  clean = clean.replace(/\\/g,"/").replace(/^\/+/,"");
  const resolved = normalize(join(root, clean));
  const rootPrefix = normalize(root + sep);
  if (resolved !== normalize(root) && !resolved.startsWith(rootPrefix)) return null;
  return resolved;
}
export async function resolveRequest(root, pathname) {
  const direct = safePath(root, pathname);
  if (!direct) return null;
  const candidates = [];
  if (pathname.endsWith("/")) candidates.push(join(direct,"index.html"));
  else {
    candidates.push(direct);
    if (!extname(direct)) candidates.push(`${direct}.html`, join(direct,"index.html"));
  }
  for (const path of candidates) {
    try { if ((await stat(path)).isFile()) return path; } catch {}
  }
  return null;
}
export function commonHeaders(path, dev = false) {
  const headers = {
    "Content-Type": contentType(path),
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Cross-Origin-Opener-Policy": "same-origin-allow-popups"
  };
  if (dev) headers["Cache-Control"] = "no-store";
  else if (/\.[a-f0-9]{12}\.(?:css|js)$/.test(path)) headers["Cache-Control"] = "public, max-age=31536000, immutable";
  else if (path.endsWith("sw.js")) headers["Cache-Control"] = "no-cache, no-store, must-revalidate";
  else if (path.endsWith(".html")) headers["Cache-Control"] = "public, max-age=0, must-revalidate";
  else headers["Cache-Control"] = "public, max-age=3600";
  return headers;
}
export async function sendFile(res, path, { dev = false, inject = "" } = {}) {
  let body = await readFile(path);
  if (inject && path.endsWith(".html")) body = Buffer.from(body.toString("utf8").replace("</body>", `${inject}</body>`));
  res.writeHead(200, commonHeaders(path, dev));
  res.end(body);
}
