// Static file server for the site. Usage: node server.mjs  (http://localhost:8119)
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL("./site", import.meta.url)));
const PORT = 8119;
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png",
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".woff2": "font/woff2", ".xml": "application/xml", ".txt": "text/plain; charset=utf-8",
  ".ico": "image/x-icon", ".mp3": "audio/mpeg", ".webmanifest": "application/manifest+json",
};

http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    let file = normalize(join(ROOT, p));
    if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
    let s = await stat(file).catch(() => null);
    if (!s && !extname(file)) { file += ".html"; s = await stat(file).catch(() => null); }
    if (s?.isDirectory()) { file = join(file, "index.html"); s = await stat(file).catch(() => null); }
    if (!s) { res.writeHead(404, { "content-type": "text/plain" }).end("Not found"); return; }
    const ext = extname(file).toLowerCase();
    const longCache = /\/(vendor|fonts|frames|img)\//.test(p);
    res.writeHead(200, {
      "content-type": TYPES[ext] || "application/octet-stream",
      "cache-control": longCache ? "public, max-age=3600" : "no-cache",
    });
    res.end(await readFile(file));
  } catch (e) { res.writeHead(500).end(String(e)); }
}).listen(PORT, () => console.log(`Canadian Legacy site on http://localhost:${PORT}`));
