import { useLocation } from "react-router";
import { strings } from "./strings";
import type { Lang } from "./types";

export function langFromPath(pathname: string): Lang {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "ru";
}

/** Strip the language prefix: "/en/commands" → "/commands". */
export function basePath(pathname: string) {
  const p = pathname.replace(/^\/en(?=\/|$)/, "");
  return p === "" ? "/" : p;
}

export function localize(path: string, lang: Lang) {
  if (lang === "ru") return path;
  return path === "/" ? "/en" : `/en${path}`;
}

export function useLang() {
  const loc = useLocation();
  const lang = langFromPath(loc.pathname);
  const t = strings[lang];
  const to = (path: string) => localize(path, lang);
  /** Same page, same query and hash, other language. */
  const switchTo = (l: Lang) => localize(basePath(loc.pathname), l) + loc.search + loc.hash;
  return { lang, t, to, switchTo, base: basePath(loc.pathname) };
}
