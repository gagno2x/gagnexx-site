/*
 * Gagnidze themes. Loaded before first paint so the saved theme applies with no flash.
 * Each preset is a full palette: background, surfaces, text, borders, accent, shadows and states.
 * Mode picks which saved preset is used: System follows the device, Light and Dark force one side.
 * The React app calls window.gxTheme.apply() on every change; the 3D scene reads the same CSS variables.
 * Surfaces use solid colours only. The one exception is the decorative page background (fx): a slow
 * iridescent layer behind everything, whose style, colours and strength the visitor picks in Appearance.
 */
(function () {
  var KEY = "gx-appearance-v2";
  // bg, surface, raised, line (decorative), edge (meaningful border, 3:1), text, text2, accent + states.
  var PRESETS = {
    // Obsidian: black volcanic glass. Near-black neutral page, cold silver rims on raised panels, a golden sheen (like gold-sheen obsidian) for choice and action.
    obsidian: { kind: "dark", bg: "#090A0D", surface: "#13151A", raised: "#1B1E25", hoverC: "#252A34", line: "#303540", edge: "#707B8D", text: "#F2F4F8", text2: "#ADB5C2", accent: "#E2BC6A", ink: "#1A1306", focus: "#F3D58C", ok: "#8DD6AF", warn: "#F0C481", err: "#F2A2A7", sheen: "#DCE2EC", rim: "#7E889A", depth: "0 1px 0 rgb(220 226 236 / 0.10) inset, 0 20px 44px -20px rgb(0 0 0 / 0.95)" },
    dark: { kind: "dark", bg: "#16171C", surface: "#1E2027", raised: "#272A33", line: "#33363F", edge: "#767B8A", text: "#F2F1F5", text2: "#ABADBA", accent: "#C9D3DF", ok: "#4CC38A", warn: "#E8B341", err: "#F26D78", sheen: "#8C8FA0", depth: "0 12px 28px -16px rgb(0 0 0 / 0.7)" },
    arctic: { kind: "dark", bg: "#0D1520", surface: "#15202E", raised: "#1E2B3C", line: "#2A394C", edge: "#5E7591", text: "#EAF1F8", text2: "#A9B8CA", accent: "#7CC4F2", ok: "#5CCBA0", warn: "#E9C062", err: "#F48A92", sheen: "#BFD8EE", depth: "0 1px 0 rgb(200 225 255 / 0.06) inset, 0 16px 34px -18px rgb(0 8 20 / 0.85)" },
    ember: { kind: "dark", bg: "#14100E", surface: "#1E1815", raised: "#29211C", line: "#3A2F28", edge: "#8C7564", text: "#F6EFE9", text2: "#C4B4A7", accent: "#E79E62", ok: "#7FCB8E", warn: "#E9C15A", err: "#F2827A", sheen: "#E8B58C", depth: "0 1px 0 rgb(255 210 170 / 0.06) inset, 0 16px 34px -18px rgb(10 4 0 / 0.85)" },
    forest: { kind: "dark", bg: "#0B130F", surface: "#121E18", raised: "#1A2A21", line: "#253B2F", edge: "#5F8771", text: "#ECF4EF", text2: "#AABEB1", accent: "#82D6A3", ok: "#82D6A3", warn: "#E3C25F", err: "#F08A84", sheen: "#B9DEC6", depth: "0 1px 0 rgb(200 255 220 / 0.05) inset, 0 16px 34px -18px rgb(0 8 4 / 0.85)" },
    pearl: { kind: "light", bg: "#F5F6F8", surface: "#FFFFFF", raised: "#EDEFF3", line: "#DFE2E8", edge: "#7A8191", text: "#13151A", text2: "#4D5462", accent: "#1F5FA8", ok: "#1D7A4D", warn: "#8A5900", err: "#B42318", sheen: "#FFFFFF", depth: "0 1px 2px rgb(20 24 36 / 0.06), 0 10px 24px -16px rgb(20 24 36 / 0.25)" },
    light: { kind: "light", bg: "#F7F4EF", surface: "#FFFDFA", raised: "#EFEBE4", line: "#DDD7CD", edge: "#8C857A", text: "#1A1922", text2: "#55535F", accent: "#0E6B66", ok: "#1E7A4C", warn: "#8A5A00", err: "#B3261E", sheen: "#FFFFFF", depth: "0 1px 0 rgb(255 255 255 / 0.9) inset, 0 14px 30px -18px rgb(40 30 20 / 0.35)" },
  };
  var DEFAULTS = { mode: "system", dark: "obsidian", light: "pearl", custom: null, fx: "flow", hue: "theme", level: 2 };
  var FX = ["none", "flow", "facets"];
  // Colour sets for the shimmer. "theme" is derived from the current accent so it always matches the palette.
  var HUES = {
    rainbow: ["#2FBF8F", "#D9B44A", "#3F9FD9"],
    magma: ["#FF5A2E", "#FF9A3C", "#D4202E"],
    ice: ["#8FD3FF", "#B9C6FF", "#6FE0DA"],
    moss: ["#6FCF7F", "#C9D65A", "#2FA88A"],
  };
  // Layer opacity per strength. Text contrast is guaranteed separately by --fx-clamp, not by keeping this low.
  var LEVEL = { dark: [0, 0.24, 0.38, 0.52], light: [0, 0.32, 0.5, 0.68] };

  function hexToRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgbToHex(r) { return "#" + r.map(function (v) { var s = Math.round(Math.max(0, Math.min(255, v))).toString(16); return s.length < 2 ? "0" + s : s; }).join("").toUpperCase(); }
  function lum(h) {
    return hexToRgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
      .reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mix(a, b, t) { var x = hexToRgb(a), y = hexToRgb(b); return rgbToHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function isHex(h) { return typeof h === "string" && /^#[0-9a-fA-F]{6}$/.test(h); }
  /* Move a colour towards `toward` until it reaches `min` contrast against every background. */
  function reach(c, bgs, min, toward) {
    var out = c, t = 0;
    function ok() { return bgs.every(function (b) { return contrast(out, b) >= min; }); }
    while (!ok() && t < 1) { t += 0.04; out = mix(c, toward, t); }
    return out;
  }
  function ink(on) { return contrast("#0B0C10", on) >= contrast("#FFFFFF", on) ? "#0B0C10" : "#FFFFFF"; }

  /** Build a full palette from four user colours. Returns the palette and every pair that is checked. */
  function fromCustom(c) {
    var bg = c.bg.toUpperCase(), surface = c.surface.toUpperCase(), accent = c.accent.toUpperCase(), text = c.text.toUpperCase();
    var kind = lum(bg) < 0.2 ? "dark" : "light";
    var raised = mix(surface, text, kind === "dark" ? 0.07 : 0.05);
    var p = {
      kind: kind, bg: bg, surface: surface, raised: raised,
      line: mix(surface, text, 0.13),
      edge: reach(mix(surface, text, 0.4), [bg, surface], 3, text),
      text: text,
      text2: reach(mix(text, surface, 0.32), [surface, raised, bg], 4.5, text),
      accent: accent,
      ok: kind === "dark" ? "#5BCB98" : "#1D7A4D", warn: kind === "dark" ? "#E6BA52" : "#8A5900", err: kind === "dark" ? "#F27C86" : "#B42318",
      sheen: mix(text, accent, 0.2),
      depth: kind === "dark" ? "0 16px 34px -18px rgb(0 0 0 / 0.8)" : "0 10px 24px -16px rgb(20 24 36 / 0.25)",
    };
    var checks = [
      { id: "textBg", a: text, b: bg, min: 4.5 },
      { id: "textSurface", a: text, b: surface, min: 4.5 },
      { id: "accentBg", a: accent, b: bg, min: 3 },
      { id: "accentSurface", a: accent, b: surface, min: 3 },
      { id: "inkAccent", a: ink(accent), b: accent, min: 4.5 },
    ].map(function (k) { var r = contrast(k.a, k.b); return { id: k.id, ratio: Math.floor(r * 10) / 10, min: k.min, ok: r >= k.min }; });
    var safeText = contrast("#FFFFFF", bg) >= 4.5 && contrast("#FFFFFF", surface) >= 4.5 ? "#FFFFFF"
      : contrast("#0B0C10", bg) >= 4.5 && contrast("#0B0C10", surface) >= 4.5 ? "#0B0C10" : null;
    return { palette: p, checks: checks, ok: checks.every(function (k) { return k.ok; }), safeText: safeText };
  }

  function validCustom(c) { return !!c && isHex(c.bg) && isHex(c.surface) && isHex(c.accent) && isHex(c.text) && fromCustom(c).ok; }

  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s === "object") {
        var out = Object.assign({}, DEFAULTS, s);
        if (out.custom && !validCustom(out.custom)) out.custom = null;
        if (["system", "light", "dark"].indexOf(out.mode) < 0) out.mode = "system";
        if (FX.indexOf(out.fx) < 0) out.fx = DEFAULTS.fx;
        if (out.hue !== "theme" && !HUES[out.hue]) out.hue = DEFAULTS.hue;
        if ([1, 2, 3].indexOf(out.level) < 0) out.level = DEFAULTS.level;
        return out;
      }
    } catch (_e) { /* storage blocked */ }
    return Object.assign({}, DEFAULTS);
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_e) { /* storage blocked */ } }
  function systemDark() { try { return window.matchMedia("(prefers-color-scheme: dark)").matches; } catch (_e) { return true; } }

  /** Which preset is shown right now, and its full token set. */
  function resolve(s) {
    var side = s.mode === "system" ? (systemDark() ? "dark" : "light") : s.mode;
    var id = s[side];
    var p;
    if (id === "custom" && s.custom && fromCustom(s.custom).palette.kind === side) p = fromCustom(s.custom).palette;
    else {
      if (!PRESETS[id] || PRESETS[id].kind !== side) id = side === "dark" ? "obsidian" : "pearl";
      p = PRESETS[id];
    }
    var bgs = [p.bg, p.surface, p.raised];
    return Object.assign({}, p, {
      id: id, side: side,
      accentInk: p.ink && contrast(p.ink, p.accent) >= 4.5 ? p.ink : ink(p.accent),
      focus: p.focus || reach(p.accent, [p.bg, p.surface], 3, p.text),
      rim: p.rim || p.line,
      accentText: reach(p.accent, bgs, 4.5, p.text),
      accentSoft: mix(p.surface, p.accent, p.kind === "dark" ? 0.18 : 0.1),
      accentLine: reach(mix(p.line, p.accent, 0.6), [p.bg, p.surface], 3, p.accent),
      okText: reach(p.ok, bgs, 4.5, p.text), warnText: reach(p.warn, bgs, 4.5, p.text), errText: reach(p.err, bgs, 4.5, p.text),
      hover: p.hoverC || mix(p.raised, p.text, 0.06),
    });
  }

  function apply(s) {
    var t = resolve(s);
    var r = document.documentElement;
    r.dataset.theme = t.id;
    r.dataset.side = t.kind;
    r.style.colorScheme = t.kind;
    var map = { bg: t.bg, surface: t.surface, raised: t.raised, line: t.line, edge: t.edge, text: t.text, text2: t.text2,
      accent: t.accent, "accent-ink": t.accentInk, "accent-text": t.accentText, "accent-soft": t.accentSoft, "accent-line": t.accentLine,
      ok: t.okText, warn: t.warnText, err: t.errText, "ok-fill": t.ok, sheen: t.sheen, hover: t.hover, depth: t.depth, focus: t.focus, rim: t.rim };
    for (var k in map) r.style.setProperty("--" + k, map[k]);
    // Background shimmer.
    var hues = s.hue === "theme" || !HUES[s.hue] ? [t.accent, mix(t.accent, "#F28C3A", 0.5), mix(t.accent, "#3FBFA6", 0.55)] : HUES[s.hue];
    r.dataset.fx = FX.indexOf(s.fx) < 0 ? DEFAULTS.fx : s.fx;
    r.style.setProperty("--fx1", hues[0]); r.style.setProperty("--fx2", hues[1]); r.style.setProperty("--fx3", hues[2]);
    r.style.setProperty("--fx-op", String(LEVEL[t.kind][s.level || DEFAULTS.level] || LEVEL[t.kind][2]));
    // Hard limit for the background: the brightest (dark side) or darkest (light side) colour it may reach while
    // every text colour that sits on the page keeps 4.5:1. Applied as a darken/lighten layer on top of the effect.
    var inks = [t.text, t.text2, t.accentText, t.okText, t.warnText, t.errText];
    var toward = t.kind === "dark" ? "#FFFFFF" : "#000000", clamp = t.bg;
    for (var step = 0.01; step <= 0.6; step += 0.01) {
      var c = mix(t.bg, toward, step);
      if (inks.every(function (k) { return contrast(k, c) >= 4.6; })) clamp = c; else break;
    }
    r.style.setProperty("--fx-clamp", clamp);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.bg);
    return t;
  }

  window.gxTheme = { KEY: KEY, DEFAULTS: DEFAULTS, PRESETS: PRESETS, HUES: HUES, LEVEL: LEVEL, mix: mix, load: load, save: save, apply: apply, resolve: resolve, fromCustom: fromCustom, contrast: contrast, isHex: isHex };
  apply(load());
})();
