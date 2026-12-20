// Checks every theme's real colour pairs against WCAG 2.2: text 4.5:1, meaningful borders and indicators 3:1.
import { readFileSync } from "node:fs";
const win = { matchMedia: (q) => ({ matches: q.includes("dark") }) };
const store = {};
globalThis.window = win; globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } };
globalThis.document = { documentElement: { dataset: {}, style: { setProperty() {} } }, querySelector: () => null };
new Function(readFileSync(new URL("../public/theme.js", import.meta.url), "utf8"))();
const g = window.gxTheme;
let fails = 0;
for (const id of Object.keys(g.PRESETS)) {
  const side = g.PRESETS[id].kind;
  const t = g.resolve({ mode: side, dark: side === "dark" ? id : "obsidian", light: side === "light" ? id : "pearl" });
  const pairs = [
    ["text/bg", t.text, t.bg, 4.5], ["text/surface", t.text, t.surface, 4.5], ["text/raised", t.text, t.raised, 4.5],
    ["text2/bg", t.text2, t.bg, 4.5], ["text2/surface", t.text2, t.surface, 4.5], ["text2/raised", t.text2, t.raised, 4.5],
    ["accentText/bg", t.accentText, t.bg, 4.5], ["accentText/surface", t.accentText, t.surface, 4.5],
    ["ink/accent", t.accentInk, t.accent, 4.5], ["accent/surface (indicator)", t.accent, t.surface, 3],
    ["edge/bg (border)", t.edge, t.bg, 3], ["edge/surface (border)", t.edge, t.surface, 3],
    ["accentLine/surface (selected)", t.accentLine, t.surface, 3],
    ["focus/bg (focus ring)", t.focus, t.bg, 3], ["focus/surface (focus ring)", t.focus, t.surface, 3],
    ["edge/raised (border)", t.edge, t.raised, 3], ["text2/hover", t.text2, t.hover, 4.5],
    ["ok/surface", t.okText, t.surface, 4.5], ["warn/surface", t.warnText, t.surface, 4.5], ["err/surface", t.errText, t.surface, 4.5],
  ];
  const bad = pairs.map(([n, a, b, min]) => [n, g.contrast(a, b), min]).filter(([, r, min]) => r < min);
  const worstText = Math.min(...pairs.filter((p) => p[3] === 4.5).map(([, a, b]) => g.contrast(a, b)));
  const worstUi = Math.min(...pairs.filter((p) => p[3] === 3).map(([, a, b]) => g.contrast(a, b)));
  console.log(`${id.padEnd(9)} text min ${worstText.toFixed(2)}  ui min ${worstUi.toFixed(2)}  ${bad.length ? "FAIL " + bad.map(([n, r]) => `${n} ${r.toFixed(2)}`).join(", ") : "ok"}`);
  fails += bad.length;
}
process.exitCode = fails ? 1 : 0;
