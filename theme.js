/*
 * Gagnidze themes. Loaded before first paint so the saved theme applies with no flash.
 * Each preset is a full palette: background, surfaces, text, borders, accent, shadows and states.
 * One tap on a palette applies it everywhere and saves it. The React app calls window.gxTheme.apply() on
 * every change; the 3D map reads the same CSS variables. Solid colours only.
 */
(function () {
  var KEY = "gx-appearance-v3";
  /*
   * Four palettes. The page background is one flat colour; depth comes from the components themselves:
   * raised surfaces get a bevel highlight (bevel), a visible bottom edge (base) and a soft shadow.
   * bg, surface, raised, line (decorative), edge (meaningful border, 3:1), text, text2, accent + states.
   */
  var PRESETS = {
    // Obsidian: a matte graphite workspace with cold silver for choice, after Obsidian's graph view.
    obsidian: { kind: "dark", bg: "#08090C", surface: "#111318", raised: "#1A1D24", hoverC: "#232731", line: "#2A2E37", edge: "#6E7889", text: "#EEF1F5", text2: "#A9B1BE", accent: "#C9D3DF", ink: "#0B0D11", focus: "#E6ECF3", ok: "#8DD6AF", warn: "#F0C481", err: "#F2A2A7", sheen: "#E6ECF3", rim: "#8A94A6", base: "#030405", bevel: "rgb(230 236 243 / 0.16)" },
    // Graphite: charcoal with bone-white action colour.
    graphite: { kind: "dark", bg: "#151618", surface: "#1D1F23", raised: "#272A2F", hoverC: "#30343A", line: "#34373D", edge: "#7A7F88", text: "#EFEFEF", text2: "#B0B3B9", accent: "#E2D9C6", ink: "#17140E", focus: "#F1EADB", ok: "#86D1A4", warn: "#EDC27A", err: "#F0A0A0", sheen: "#E9E6DF", rim: "#8C8F96", base: "#0A0B0C", bevel: "rgb(255 250 240 / 0.12)" },
    // Midnight: inky blue with an ice-blue action colour.
    midnight: { kind: "dark", bg: "#090E1A", surface: "#101729", raised: "#182137", hoverC: "#212C46", line: "#26314A", edge: "#6A7D9E", text: "#EAF0FA", text2: "#A6B3C9", accent: "#A7CBF4", ink: "#07101E", focus: "#D3E6FB", ok: "#86D6B2", warn: "#F0C67F", err: "#F4A6AE", sheen: "#D3E6FB", rim: "#7F93B6", base: "#04070E", bevel: "rgb(211 230 251 / 0.14)" },
    // Light: paper white with graphite action colour.
    light: { kind: "light", bg: "#F3F4F6", surface: "#FFFFFF", raised: "#ECEEF2", hoverC: "#E2E6EB", line: "#D7DBE2", edge: "#767E8C", text: "#12151B", text2: "#4B5260", accent: "#1E2430", ink: "#FFFFFF", focus: "#1E2430", ok: "#1D7A4D", warn: "#8A5900", err: "#B42318", sheen: "#FFFFFF", rim: "#FFFFFF", base: "#BCC2CB", bevel: "rgb(255 255 255 / 0.9)" },
  };
  var DEFAULTS = { theme: "obsidian", custom: null };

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
        var out = { theme: s.theme, custom: s.custom && validCustom(s.custom) ? s.custom : null };
        if (!(PRESETS[out.theme] || (out.theme === "custom" && out.custom))) out.theme = DEFAULTS.theme;
        return out;
      }
    } catch (_e) { /* storage blocked */ }
    return Object.assign({}, DEFAULTS);
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_e) { /* storage blocked */ } }
  /** The palette shown right now, with every derived token. */
  function resolve(s) {
    var id = s.theme, p;
    if (id === "custom" && s.custom) p = fromCustom(s.custom).palette;
    else { if (!PRESETS[id]) id = DEFAULTS.theme; p = PRESETS[id]; }
    var side = p.kind;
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
      base: p.base || mix(p.bg, p.kind === "dark" ? "#000000" : p.text, p.kind === "dark" ? 0.6 : 0.22),
      bevel: p.bevel || (p.kind === "dark" ? "rgb(255 255 255 / 0.12)" : "rgb(255 255 255 / 0.85)"),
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
      ok: t.okText, warn: t.warnText, err: t.errText, "ok-fill": t.ok, sheen: t.sheen, hover: t.hover, depth: t.depth, focus: t.focus, rim: t.rim, base: t.base, bevel: t.bevel };
    for (var k in map) r.style.setProperty("--" + k, map[k]);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.bg);
    try { window.dispatchEvent(new Event("gx-theme")); } catch (_e) { /* old browsers */ }
    return t;
  }

  window.gxTheme = { KEY: KEY, DEFAULTS: DEFAULTS, PRESETS: PRESETS, mix: mix, load: load, save: save, apply: apply, resolve: resolve, fromCustom: fromCustom, contrast: contrast, isHex: isHex };
  apply(load());
})();
