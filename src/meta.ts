import { strings } from "./i18n/strings";
import type { Lang } from "./i18n/types";

export type PageKey = "home" | "commands" | "demo" | "docs" | "notFound";

export const pageMeta = (page: PageKey, lang: Lang) => strings[lang].meta[page];

export const routes: { path: string; page: PageKey }[] = [
  { path: "/", page: "home" },
  { path: "/commands", page: "commands" },
  { path: "/demo", page: "demo" },
  { path: "/docs", page: "docs" },
];
