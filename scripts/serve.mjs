// Static server for dist/ that behaves like a typical host: /commands → commands/index.html, unknown → 404.html.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".woff": "font/woff", ".json": "application/json" };

async function file(p) { try { const s = await stat(p); return s.isFile() ? p : null; } catch { return null; } }

createServer(async (req, res) => {
  const base = (process.env.BASE_PATH || "/").replace(/\/$/, "");
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (base && path.startsWith(base)) path = path.slice(base.length) || "/";
  const safe = normalize(path).replace(/^(\.\.[/\\])+/, "");
  const found = (await file(join(dist, safe))) || (await file(join(dist, safe, "index.html")));
  const target = found || join(dist, "404.html");
  res.writeHead(found ? 200 : 404, { "Content-Type": types[extname(target)] || "application/octet-stream" });
  res.end(await readFile(target));
}).listen(port, () => console.log(`GAGNEXX site: http://localhost:${port}`));
