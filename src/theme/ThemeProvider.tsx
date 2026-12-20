import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type PresetId = "obsidian" | "graphite" | "midnight" | "light";
export interface CustomColors { bg: string; surface: string; accent: string; text: string }
export interface Appearance { theme: PresetId | "custom"; custom: CustomColors | null }
export interface Palette {
  kind: "dark" | "light"; bg: string; surface: string; raised: string; line: string; edge: string; text: string; text2: string;
  accent: string; ok: string; warn: string; err: string; sheen: string;
}
export interface Tokens extends Palette {
  id: PresetId | "custom"; side: "dark" | "light";
  accentInk: string; accentText: string; accentSoft: string; accentLine: string; okText: string; warnText: string; errText: string;
  hover: string; focus: string; rim: string; base: string; bevel: string;
}
export interface ContrastCheck { id: "textBg" | "textSurface" | "accentBg" | "accentSurface" | "inkAccent"; ratio: number; min: number; ok: boolean }
export interface CustomResult { palette: Palette; checks: ContrastCheck[]; ok: boolean; safeText: string | null }

interface GxTheme {
  KEY: string;
  DEFAULTS: Appearance;
  PRESETS: Record<PresetId, Palette>;
  load(): Appearance;
  save(a: Appearance): void;
  apply(a: Appearance): Tokens;
  resolve(a: Appearance): Tokens;
  fromCustom(c: CustomColors): CustomResult;
  contrast(a: string, b: string): number;
  isHex(h: string): boolean;
}

declare global { interface Window { gxTheme?: GxTheme } }

/** Dark palettes first; Light stays a separate option. */
export const PRESET_IDS: PresetId[] = ["obsidian", "graphite", "midnight", "light"];
export const DEFAULT_APPEARANCE: Appearance = { theme: "obsidian", custom: null };

/** Used during prerender, before theme.js runs in the browser (Obsidian). */
const SSR_TOKENS: Tokens = {
  kind: "dark", id: "obsidian", side: "dark", bg: "#08090C", surface: "#111318", raised: "#1A1D24", line: "#2A2E37", edge: "#6E7889",
  text: "#EEF1F5", text2: "#A9B1BE", accent: "#C9D3DF", ok: "#8DD6AF", warn: "#F0C481", err: "#F2A2A7", sheen: "#E6ECF3",
  accentInk: "#0B0D11", accentText: "#C9D3DF", accentSoft: "#2A2E35", accentLine: "#8D96A3", okText: "#8DD6AF", warnText: "#F0C481", errText: "#F2A2A7",
  hover: "#232731", focus: "#E6ECF3", rim: "#8A94A6", base: "#030405", bevel: "rgb(230 236 243 / 0.16)",
};

interface Ctx {
  appearance: Appearance;
  tokens: Tokens;
  ready: boolean;
  choose(id: PresetId): void;
  saveCustom(c: CustomColors): void;
  reset(): void;
  api: GxTheme | null;
}
const ThemeCtx = createContext<Ctx>({ appearance: DEFAULT_APPEARANCE, tokens: SSR_TOKENS, ready: false, choose: () => {}, saveCustom: () => {}, reset: () => {}, api: null });

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appearance, setAppearance] = useState<Appearance>(DEFAULT_APPEARANCE);
  const [tokens, setTokens] = useState<Tokens>(SSR_TOKENS);
  const [api, setApi] = useState<GxTheme | null>(null);

  // Read the saved choice after hydration so server and client markup match. theme.js already painted it.
  useEffect(() => {
    const g = window.gxTheme;
    if (!g) return;
    setApi(g);
    const saved = g.load();
    setAppearance(saved);
    setTokens(g.resolve(saved));
  }, []);

  const commit = useCallback((next: Appearance) => {
    setAppearance(next);
    const g = window.gxTheme;
    if (!g) return;
    g.save(next);
    setTokens(g.apply(next));
  }, []);

  const choose = useCallback((id: PresetId) => commit({ ...appearance, theme: id }), [appearance, commit]);
  const saveCustom = useCallback((c: CustomColors) => commit({ theme: "custom", custom: c }), [commit]);
  const reset = useCallback(() => {
    try { localStorage.removeItem(window.gxTheme?.KEY ?? "gx-appearance-v3"); } catch { /* storage blocked */ }
    setAppearance(DEFAULT_APPEARANCE);
    if (window.gxTheme) setTokens(window.gxTheme.apply(DEFAULT_APPEARANCE));
  }, []);

  const value = useMemo<Ctx>(() => ({ appearance, tokens, ready: !!api, choose, saveCustom, reset, api }), [appearance, tokens, api, choose, saveCustom, reset]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
