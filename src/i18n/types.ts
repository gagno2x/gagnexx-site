export type Lang = "ru" | "en";
export type L10n = { ru: string; en: string };
export const pick = (l: L10n, lang: Lang) => l[lang];
