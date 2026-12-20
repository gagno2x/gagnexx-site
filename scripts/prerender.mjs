// Renders every public page in both languages to static HTML in dist/.
// SITE_URL (optional) adds canonical, hreflang and an absolute og:image, which Discord needs for previews.
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ssr = await import(pathToFileURL(join(root, "dist-ssr", "entry-server.js")).href);
const template = await readFile(join(dist, "index.html"), "utf8");
const site = (process.env.SITE_URL || "").replace(/\/$/, "");
await writeFile(join(dist, ".nojekyll"), "");

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const local = (path, lang) => (lang === "ru" ? path : path === "/" ? "/en" : `/en${path}`);

function page(url, page, lang) {
  const m = ssr.pageMeta(page, lang);
  let html = template
    .replace('<html lang="ru">', `<html lang="${lang}">`)
    .replace("<title>Gagnidze</title>", `<title>${esc(m.title)}</title>`)
    .replace('<meta name="description" content="" />', `<meta name="description" content="${esc(m.desc)}" />`)
    .replace('<meta property="og:title" content="Gagnidze" />', `<meta property="og:title" content="${esc(m.title)}" />`)
    .replace('<meta property="og:description" content="" />', `<meta property="og:description" content="${esc(m.desc)}" />`)
    .replace('<meta property="og:locale" content="ru_RU" />', `<meta property="og:locale" content="${lang === "ru" ? "ru_RU" : "en_US"}" />`)
    .replace("<!--app-->", ssr.render(url));
  if (site) {
    const base = url.replace(/^\/en(?=\/|$)/, "") || "/";
    const extra = [
      `<link rel="canonical" href="${site}${url}" />`,
      `<link rel="alternate" hreflang="ru" href="${site}${local(base, "ru")}" />`,
      `<link rel="alternate" hreflang="en" href="${site}${local(base, "en")}" />`,
      `<meta property="og:url" content="${site}${url}" />`,
    ].join("\n    ");
    html = html.replace("<!--head-extra-->", extra).replace('content="/og.png"', `content="${site}/og.png"`);
  }
  return html;
}

let n = 0;
for (const lang of ["ru", "en"]) {
  for (const r of ssr.routes) {
    const url = local(r.path, lang);
    const file = url === "/" ? join(dist, "index.html") : join(dist, url.slice(1), "index.html");
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, page(url, r.page, lang));
    n++;
  }
}
await writeFile(join(dist, "404.html"), page("/404", "notFound", "ru"));
await rm(join(root, "dist-ssr"), { recursive: true, force: true });
console.log(`prerendered ${n} pages + 404.html${site ? ` for ${site}` : " (set SITE_URL for canonical links and absolute og:image)"}`);
