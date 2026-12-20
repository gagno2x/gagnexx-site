import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Mode = "system" | "dark" | "light";
export type AccentPreset = "amethyst" | "lime" | "ice" | "cinnabar";
export interface Appearance { mode: Mode; accent: AccentPreset | "custom"; custom: string }
export interface Tokens {
  mode: "dark" | "light";
  bg: string; panel: string; raised: string; border: string; text: string; text2: string;
  ok: string; warn: string; err: string;
  accent: string; accentInk: string; accentText: string; accentSoft: string; accentLine: string; accentContrast: number;
}

interface GxTheme {
  KEY: string;
  DEFAULTS: Appearance;
  PRESETS: Record<AccentPreset, { dark: string; light: string }>;
  load(): Appearance;
  save(a: Appearance): void;
  apply(a: Appearance): Tokens;
  tokens(a: Appearance): Tokens;
  contrast(a: string, b: string): number;
  isHex(h: string): boolean;
}

declare global { interface Window { gxTheme?: GxTheme } }

export const PRESET_IDS: AccentPreset[] = ["amethyst", "lime", "ice", "cinnabar"];
export const DEFAULT_APPEARANCE: Appearance = { mode: "system", accent: "amethyst", custom: "#B39BFF" };

/** Used during prerender, before theme.js runs in the browser. */
const SSR_TOKENS: Tokens = {
  mode: "dark", bg: "#121318", panel: "#1B1D25", raised: "#232632", border: "#353844", text: "#F2F1F5", text2: "#A8AAB8",
  ok: "#4CC38A", warn: "#E8B341", err: "#F26D78", accent: "#B39BFF", accentInk: "#0E0F13", accentText: "#B39BFF",
  accentSoft: "#2A2840", accentLine: "#7A6CB0", accentContrast: 7.4,
};

interface Ctx { appearance: Appearance; tokens: Tokens; set(p: Partial<Appearance>): void; reset(): void; presets: GxTheme["PRESETS"] | null }
const ThemeCtx = createContext<Ctx>({ appearance: DEFAULT_APPEARANCE, tokens: SSR_TOKENS, set: () => {}, reset: () => {}, presets: null });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [tokens, setTokens] = useState<Tokens>(SSR_TOKENS);

  // Read the saved choice after hydration so server and client markup match.
  useEffect(() => {
    const g = window.gxTheme;
    if (!g) return;
    const saved = g.load();
    setAppearance(saved);
    setTokens(g.tokens(saved));
  }, []);

  // Follow the device theme while the user hasn't picked one.
  useEffect(() => {
    const g = window.gxTheme;
    if (!g || appearance.mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => setTokens(g.apply(appearance));
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [appearance]);

  const commit = useCallback((next: Appearance) => {
    const g = window.gxTheme;
    setAppearance(next);
    if (!g) return;
    g.save(next);
    setTokens(g.apply(next));
  }, []);

  const set = useCallback((p: Partial<Appearance>) => commit({ ...appearance, ...p }), [appearance, commit]);
  const reset = useCallback(() => {
    try { localStorage.removeItem(window.gxTheme?.KEY ?? "gx-appearance"); } catch { /* storage blocked */ }
    setAppearance(DEFAULT_APPEARANCE);
    if (window.gxTheme) setTokens(window.gxTheme.apply(DEFAULT_APPEARANCE));
  }, []);

  const value = useMemo<Ctx>(() => ({ appearance, tokens, set, reset, presets: typeof window !== "undefined" ? window.gxTheme?.PRESETS ?? null : null }), [appearance, tokens, set, reset]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
