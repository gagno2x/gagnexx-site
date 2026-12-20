/*
 * GAGNEXX design tokens. Loaded before first paint so the saved theme and accent apply with no flash.
 * The React app calls window.gxTheme.apply() on every change; the 3D scene reads the same CSS variables.
 * Solid colours only: every derived shade is a flat mix, never a gradient.
 */
(function () {
  var KEY = "gx-appearance";
  var BASE = {
    dark: { bg: "#121318", panel: "#1B1D25", raised: "#232632", border: "#353844", text: "#F2F1F5", text2: "#A8AAB8", ok: "#4CC38A", warn: "#E8B341", err: "#F26D78" },
    light: { bg: "#F7F4EF", panel: "#FFFDFA", raised: "#EFEBE4", border: "#D6D0C6", text: "#1A1922", text2: "#55535F", ok: "#1E7A4C", warn: "#8A5A00", err: "#B3261E" },
  };
  var PRESETS = {
    amethyst: { dark: "#B39BFF", light: "#5B3FD1" },
    lime: { dark: "#C4F04E", light: "#4A6A00" },
    ice: { dark: "#7FD6F2", light: "#0B6A86" },
    cinnabar: { dark: "#FF7357", light: "#B1361C" },
  };
  var DEFAULTS = { mode: "system", accent: "amethyst", custom: "#B39BFF" };

  function hexToRgb(h) { var n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function rgbToHex(r) { return "#" + r.map(function (v) { var s = Math.round(Math.max(0, Math.min(255, v))).toString(16); return s.length < 2 ? "0" + s : s; }).join("").toUpperCase(); }
  function lum(h) {
    return hexToRgb(h).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); })
      .reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0);
  }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function mix(a, b, t) { var x = hexToRgb(a), y = hexToRgb(b); return rgbToHex(x.map(function (v, i) { return v + (y[i] - v) * t; })); }
  function isHex(h) { return typeof h === "string" && /^#[0-9a-fA-F]{6}$/.test(h); }
  /* Move the accent towards text colour until it reads as text on the background (4.5:1). */
  function readable(accent, bg, toward) {
    var c = accent, t = 0;
    while (contrast(c, bg) < 4.5 && t < 1) { t += 0.05; c = mix(accent, toward, t); }
    return c;
  }

  function load() {
    try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object") return Object.assign({}, DEFAULTS, s); } catch (_e) { /* storage blocked */ }
    return Object.assign({}, DEFAULTS);
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (_e) { /* storage blocked */ } }
  function systemDark() { try { return window.matchMedia("(prefers-color-scheme: dark)").matches; } catch (_e) { return true; } }
  function resolvedMode(s) { return s.mode === "system" ? (systemDark() ? "dark" : "light") : s.mode; }

  function tokens(s) {
    var mode = resolvedMode(s);
    var b = BASE[mode];
    var accent = s.accent === "custom" && isHex(s.custom) ? s.custom.toUpperCase() : (PRESETS[s.accent] || PRESETS.amethyst)[mode];
    var ink = contrast("#000000", accent) >= contrast("#FFFFFF", accent) ? "#0E0F13" : "#FFFFFF";
    return Object.assign({}, b, {
      mode: mode,
      accent: accent,
      accentInk: ink,
      accentText: readable(accent, b.bg, b.text),
      accentSoft: mix(b.panel, accent, mode === "dark" ? 0.16 : 0.12),
      accentLine: mix(b.border, accent, 0.55),
      accentContrast: contrast(accent, b.bg),
    });
  }

  function apply(s) {
    var t = tokens(s);
    var r = document.documentElement;
    r.dataset.theme = t.mode;
    r.style.colorScheme = t.mode;
    var map = { bg: t.bg, panel: t.panel, raised: t.raised, border: t.border, text: t.text, text2: t.text2, ok: t.ok, warn: t.warn, err: t.err,
      accent: t.accent, "accent-ink": t.accentInk, "accent-text": t.accentText, "accent-soft": t.accentSoft, "accent-line": t.accentLine };
    for (var k in map) r.style.setProperty("--" + k, map[k]);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t.bg);
    return t;
  }

  window.gxTheme = { KEY: KEY, DEFAULTS: DEFAULTS, PRESETS: PRESETS, BASE: BASE, load: load, save: save, apply: apply, tokens: tokens, contrast: contrast, isHex: isHex };
  apply(load());
})();
