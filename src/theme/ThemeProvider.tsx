import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Mode = "system" | "light" | "dark";
export type PresetId = "obsidian" | "dark" | "arctic" | "ember" | "forest" | "pearl" | "light";
export interface CustomColors { bg: string; surface: string; accent: string; text: string }
export interface Appearance { mode: Mode; dark: PresetId | "custom"; light: PresetId | "custom"; custom: CustomColors | null }
export interface Palette {
  kind: "dark" | "light"; bg: string; surface: string; raised: string; line: string; edge: string; text: string; text2: string;
  accent: string; ok: string; warn: string; err: string; sheen: string; depth: string;
}
export interface Tokens extends Palette {
  id: PresetId | "custom"; side: "dark" | "light";
  accentInk: string; accentText: string; accentSoft: string; accentLine: string; okText: string; warnText: string; errText: string; hover: string;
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

export const DARK_PRESETS: PresetId[] = ["obsidian", "dark", "arctic", "ember", "forest"];
export const LIGHT_PRESETS: PresetId[] = ["pearl", "light"];
export const DEFAULT_APPEARANCE: Appearance = { mode: "system", dark: "obsidian", light: "pearl", custom: null };

/** Used during prerender, before theme.js runs in the browser (Obsidian). */
const SSR_TOKENS: Tokens = {
  kind: "dark", id: "obsidian", side: "dark", bg: "#090A0D", surface: "#14161B", raised: "#1D2028", line: "#272B34", edge: "#626A7B",
  text: "#F0F2F5", text2: "#ADB3C0", accent: "#A99BEB", ok: "#5BCB98", warn: "#E6BA52", err: "#F27C86", sheen: "#C9CFDA", depth: "",
  accentInk: "#0B0C10", accentText: "#A99BEB", accentSoft: "#2B2C3D", accentLine: "#7A71AE", okText: "#5BCB98", warnText: "#E6BA52", errText: "#F27C86", hover: "#2A2D35",
};

interface Ctx {
  appearance: Appearance;
  tokens: Tokens;
  ready: boolean;
  setMode(m: Mode): void;
  choose(id: PresetId): void;
  saveCustom(c: CustomColors): void;
  reset(): void;
  api: GxTheme | null;
}
const ThemeCtx = createContext<Ctx>({ appearance: DEFAULT_APPEARANCE, tokens: SSR_TOKENS, ready: false, setMode: () => {}, choose: () => {}, saveCustom: () => {}, reset: () => {}, api: null });

const systemSide = () => (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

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

  // Follow the device theme while the mode is System.
  useEffect(() => {
    const g = window.gxTheme;
    if (!g || appearance.mode !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => setTokens(g.apply(appearance));
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [appearance]);

  const commit = useCallback((next: Appearance) => {
    setAppearance(next);
    const g = window.gxTheme;
    if (!g) return;
    g.save(next);
    setTokens(g.apply(next));
  }, []);

  /** Picking a preset saves it for its side and shows it, switching mode if System would hide it. */
  const showSide = (a: Appearance, side: "dark" | "light"): Mode => (a.mode === "system" ? (systemSide() === side ? "system" : side) : side);

  const setMode = useCallback((m: Mode) => commit({ ...appearance, mode: m }), [appearance, commit]);
  const choose = useCallback((id: PresetId) => {
    const side = DARK_PRESETS.includes(id) ? "dark" : "light";
    commit({ ...appearance, [side]: id, mode: showSide(appearance, side) });
  }, [appearance, commit]);
  const saveCustom = useCallback((c: CustomColors) => {
    const g = window.gxTheme;
    if (!g) return;
    const side = g.fromCustom(c).palette.kind;
    commit({ ...appearance, custom: c, [side]: "custom", mode: showSide(appearance, side) });
  }, [appearance, commit]);
  const reset = useCallback(() => {
    try { localStorage.removeItem(window.gxTheme?.KEY ?? "gx-appearance-v2"); } catch { /* storage blocked */ }
    setAppearance(DEFAULT_APPEARANCE);
    if (window.gxTheme) setTokens(window.gxTheme.apply(DEFAULT_APPEARANCE));
  }, []);

  const value = useMemo<Ctx>(() => ({ appearance, tokens, ready: !!api, setMode, choose, saveCustom, reset, api }), [appearance, tokens, api, setMode, choose, saveCustom, reset]);
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
