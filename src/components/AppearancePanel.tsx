import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { useLang } from "../i18n/useLang";
import { PRESET_IDS, useTheme, type ContrastCheck, type CustomColors, type Palette, type PresetId } from "../theme/ThemeProvider";
import { Icon } from "./Icon";

const FIELDS: (keyof CustomColors)[] = ["bg", "surface", "accent", "text"];
const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);
/** Which two colours each contrast check compares, so the warning can sit next to that pair. */
const PAIR: Record<ContrastCheck["id"], [keyof CustomColors | "ink", keyof CustomColors]> = {
  textBg: ["text", "bg"], textSurface: ["text", "surface"], accentBg: ["accent", "bg"], accentSurface: ["accent", "surface"], inkAccent: ["ink", "accent"],
};

const TX = {
  ru: {
    palettes: "Палитры", custom: "Свои цвета", customHint: "Фон, панели, акцент и текст", savedCustom: "Свои",
    names: { obsidian: "Obsidian", graphite: "Graphite", midnight: "Midnight", light: "Light" } as Record<PresetId, string>,
    hints: { obsidian: "матовый графит, серебряный акцент", graphite: "угольный, акцент цвета кости", midnight: "чернильно-синий, ледяной акцент", light: "белая бумага, графитовый акцент" } as Record<PresetId, string>,
    fields: { bg: "Фон", surface: "Панели", accent: "Акцент", text: "Текст" } as Record<keyof CustomColors, string>,
    back: "Назад к палитрам", pick: (f: string) => `Выбрать оттенок: ${f}`, hex: "HEX", hexHint: "Формат #RRGGBB, например #1A1D24", invalid: (v: string) => `«${v}» — не цвет. Нужно #RRGGBB, шесть знаков после #.`,
    preview: "Предпросмотр", pairs: "Контраст пар", apply: "Применить", cancel: "Отменить", applied: "Применено — сохранится после перезагрузки",
    checks: { textBg: "Текст на фоне", textSurface: "Текст на панели", accentBg: "Акцент на фоне", accentSurface: "Акцент на панели", inkAccent: "Надпись на кнопке" } as Record<ContrastCheck["id"], string>,
    need: (r: number, m: number) => `${r.toFixed(1)}:1 — нужно ${m}:1`, ok: (r: number) => `${r.toFixed(1)}:1`,
    blocked: "Исправь отмеченное, чтобы применить.", fixText: "Подобрать читаемый текст", reset: "Сбросить оформление", node: "Модуль", card: "Карточка", cardSub: "Так будут выглядеть панели", button: "Кнопка",
    current: "выбрано",
  },
  en: {
    palettes: "Palettes", custom: "Custom colours", customHint: "Background, panels, accent and text", savedCustom: "Custom",
    names: { obsidian: "Obsidian", graphite: "Graphite", midnight: "Midnight", light: "Light" } as Record<PresetId, string>,
    hints: { obsidian: "matte graphite, silver accent", graphite: "charcoal, bone accent", midnight: "inky blue, ice accent", light: "white paper, graphite accent" } as Record<PresetId, string>,
    fields: { bg: "Background", surface: "Panels", accent: "Accent", text: "Text" } as Record<keyof CustomColors, string>,
    back: "Back to palettes", pick: (f: string) => `Pick a shade: ${f}`, hex: "HEX", hexHint: "Format #RRGGBB, e.g. #1A1D24", invalid: (v: string) => `“${v}” isn't a colour. Use #RRGGBB, six characters after #.`,
    preview: "Preview", pairs: "Contrast of pairs", apply: "Apply", cancel: "Cancel", applied: "Applied — kept after reload",
    checks: { textBg: "Text on background", textSurface: "Text on panel", accentBg: "Accent on background", accentSurface: "Accent on panel", inkAccent: "Button label" } as Record<ContrastCheck["id"], string>,
    need: (r: number, m: number) => `${r.toFixed(1)}:1 — needs ${m}:1`, ok: (r: number) => `${r.toFixed(1)}:1`,
    blocked: "Fix the marked items to apply.", fixText: "Pick readable text", reset: "Reset appearance", node: "Module", card: "Card", cardSub: "This is how panels will look", button: "Button",
    current: "selected",
  },
};

const inkFor = (accent: string, contrast: (a: string, b: string) => number) => (contrast("#0B0C10", accent) >= contrast("#FFFFFF", accent) ? "#0B0C10" : "#FFFFFF");
function vars(p: Palette, ink: string): CSSProperties {
  return { "--pv-bg": p.bg, "--pv-surface": p.surface, "--pv-raised": p.raised, "--pv-line": p.line, "--pv-edge": p.edge, "--pv-text": p.text, "--pv-text2": p.text2, "--pv-accent": p.accent, "--pv-ink": ink } as CSSProperties;
}

/**
 * Appearance. Level 1: a row of round swatches, one tap applies a palette everywhere (background, panels, accent,
 * graph, demos) and saves it. Level 2: your own colours — four labelled swatches, a shade picker with HEX, a live
 * preview of a graph fragment, a card and a button, and Apply / Cancel. Invalid HEX or failing contrast blocks Apply.
 */
export function AppearancePanel() {
  const { lang } = useLang();
  const x = TX[lang];
  const { appearance, tokens, choose, saveCustom, reset, api } = useTheme();
  const [level, setLevel] = useState<1 | 2>(1);
  const id = useId();
  const backRef = useRef<HTMLButtonElement>(null);
  const customRef = useRef<HTMLButtonElement>(null);

  const base: CustomColors = useMemo(() => appearance.custom ?? { bg: tokens.bg, surface: tokens.surface, accent: tokens.accent, text: tokens.text },
    [appearance.custom, tokens.bg, tokens.surface, tokens.accent, tokens.text]);
  const [raw, setRaw] = useState<CustomColors>(base);
  const [edit, setEdit] = useState<keyof CustomColors>("bg");
  const [applied, setApplied] = useState(false);
  useEffect(() => { if (!applied) return; const t = setTimeout(() => setApplied(false), 2600); return () => clearTimeout(t); }, [applied]);

  const valid = FIELDS.every((f) => isHex(raw[f]));
  // The preview keeps the last valid colour for a field that is being typed, so it never goes blank.
  const shownColors = useMemo(() => {
    const out = {} as CustomColors;
    for (const f of FIELDS) out[f] = (isHex(raw[f]) ? raw[f] : base[f]).toUpperCase();
    return out;
  }, [raw, base]);
  const result = useMemo(() => (api ? api.fromCustom(shownColors) : null), [api, shownColors]);
  const canApply = valid && !!result?.ok;
  const bad = new Set(result?.checks.filter((c) => !c.ok).map((c) => c.id) ?? []);

  const open2 = () => { setRaw(base); setEdit("bg"); setLevel(2); requestAnimationFrame(() => backRef.current?.focus()); };
  const close2 = () => { setLevel(1); requestAnimationFrame(() => customRef.current?.focus()); };
  const setField = (f: keyof CustomColors, v: string) => {
    let next = v.trim();
    if (next && !next.startsWith("#")) next = `#${next}`;
    setRaw((r) => ({ ...r, [f]: next.slice(0, 7) }));
  };

  if (level === 1) {
    const circles: { key: PresetId | "custom"; colors: string[]; name: string; hint: string }[] = PRESET_IDS.map((pid) => {
      const p = api?.PRESETS[pid];
      return { key: pid, colors: p ? [p.bg, p.surface, p.accent] : [], name: x.names[pid], hint: x.hints[pid] };
    });
    if (appearance.custom) circles.push({ key: "custom", colors: [appearance.custom.bg, appearance.custom.surface, appearance.custom.accent], name: x.savedCustom, hint: x.customHint });
    return (
      <div className="appearance">
        <p className="label" id={`${id}-pal`}>{x.palettes}</p>
        <div className="swatches" role="radiogroup" aria-labelledby={`${id}-pal`}>
          {circles.map((c) => {
            const on = appearance.theme === c.key;
            return (
              <button key={c.key} type="button" role="radio" aria-checked={on} className="swatch" title={`${c.name} — ${c.hint}`} aria-label={`${c.name}: ${c.hint}`}
                onClick={() => (c.key === "custom" ? appearance.custom && saveCustom(appearance.custom) : choose(c.key))}>
                <span className="swatch__ring" aria-hidden="true">
                  <span className="swatch__disc" style={{ background: c.colors.length ? `conic-gradient(${c.colors[0]} 0 50%, ${c.colors[1]} 0 75%, ${c.colors[2]} 0)` : undefined }} />
                  {on && <span className="swatch__check"><Icon name="check" size={14} /></span>}
                </span>
                <span className="swatch__name">{c.name}</span>
              </button>
            );
          })}
        </div>
        <p className="small muted swatch__now" aria-live="polite">{(appearance.theme === "custom" ? x.savedCustom : x.names[appearance.theme as PresetId])} · {appearance.theme === "custom" ? x.customHint : x.hints[appearance.theme as PresetId]}</p>

        <button ref={customRef} type="button" className="navrow" onClick={open2}>
          <span className="navrow__icon" aria-hidden="true"><Icon name="pipette" size={18} /></span>
          <span className="navrow__text"><strong>{x.custom}</strong><span className="small muted">{x.customHint}</span></span>
          <Icon name="arrow" size={18} />
        </button>
        <button type="button" className="btn btn--text btn--sm appearance__reset" onClick={reset}><Icon name="reset" size={16} /> {x.reset}</button>
      </div>
    );
  }

  const ink = result && api ? inkFor(result.palette.accent, api.contrast) : "#000";
  const colorOf = (k: keyof CustomColors | "ink") => (k === "ink" ? ink : isHex(raw[k]) ? raw[k] : "transparent");
  const editErr = !isHex(raw[edit]) ? x.invalid(raw[edit] || "#") : null;

  return (
    <div className="appearance appearance--custom">
      <button ref={backRef} type="button" className="btn btn--text btn--sm" onClick={close2}><span className="flip" aria-hidden="true"><Icon name="arrow" size={16} /></span> {x.back}</button>

      <div className="cswatches" role="radiogroup" aria-label={x.custom}>
        {FIELDS.map((f) => {
          const ok = isHex(raw[f]);
          return (
            <button key={f} type="button" role="radio" aria-checked={edit === f} className={`cswatch ${ok ? "" : "is-bad"}`} onClick={() => setEdit(f)} aria-label={`${x.fields[f]}: ${ok ? raw[f] : x.invalid(raw[f] || "#")}`}>
              <span className="cswatch__disc" style={{ background: ok ? raw[f] : undefined }} aria-hidden="true">{!ok && <Icon name="alert" size={16} />}</span>
              <span className="cswatch__name">{x.fields[f]}</span>
              <span className="cswatch__hex mono">{raw[f] || "—"}</span>
            </button>
          );
        })}
      </div>

      <div className="picker">
        <label className="picker__shade" title={x.pick(x.fields[edit])}>
          <input type="color" aria-label={x.pick(x.fields[edit])} value={isHex(raw[edit]) ? raw[edit] : "#000000"} onChange={(e) => setField(edit, e.target.value.toUpperCase())} />
          <span className="picker__face" style={{ background: isHex(raw[edit]) ? raw[edit] : undefined }} aria-hidden="true"><Icon name="pipette" size={16} /></span>
        </label>
        <div className="field picker__hex">
          <label htmlFor={`${id}-hex`}>{x.fields[edit]} · {x.hex}</label>
          <input id={`${id}-hex`} className="input mono" value={raw[edit]} maxLength={7} spellCheck={false} autoComplete="off"
            aria-invalid={!!editErr} aria-describedby={`${id}-hexh`} onChange={(e) => setField(edit, e.target.value)} />
          <span id={`${id}-hexh`} className={`hint ${editErr ? "hint--err" : ""}`} role={editErr ? "alert" : undefined}>{editErr ?? x.hexHint}</span>
        </div>
      </div>

      <p className="label">{x.preview}</p>
      {result ? (
        <div className="pv" style={vars(result.palette, ink)}>
          <svg className="pv__graph" viewBox="0 0 220 90" aria-hidden="true">
            <path d="M30 60 L90 30 L160 52 L200 22" className="pv__edge" />
            <path d="M90 30 Q120 80 160 52" className="pv__edge pv__edge--on" />
            <circle cx="30" cy="60" r="6" className="pv__node" /><circle cx="90" cy="30" r="9" className="pv__node pv__node--on" />
            <circle cx="160" cy="52" r="7" className="pv__node" /><circle cx="200" cy="22" r="5" className="pv__node" />
            <text x="90" y="56" className="pv__label" textAnchor="middle">{x.node}</text>
          </svg>
          <div className="pv__card"><strong>{x.card}</strong><span>{x.cardSub}</span></div>
          <span className="pv__btn">{x.button}</span>
        </div>
      ) : <div className="pv pv--empty" aria-hidden="true" />}

      {result && (
        <>
          <p className="label">{x.pairs}</p>
          <ul className="pairs">
            {result.checks.map((c) => {
              const [a, b] = PAIR[c.id];
              return (
                <li key={c.id} className={c.ok ? "is-ok" : "is-bad"}>
                  <span className="pairs__sw" aria-hidden="true"><span style={{ background: colorOf(b) }}><i style={{ background: colorOf(a) }} /></span></span>
                  <span className="pairs__name">{x.checks[c.id]}</span>
                  <span className="pairs__r">{c.ok ? <><Icon name="check" size={14} /> {x.ok(c.ratio)}</> : <><Icon name="alert" size={14} /> {x.need(c.ratio, c.min)}</>}</span>
                </li>
              );
            })}
          </ul>
          {result.safeText && (bad.has("textBg") || bad.has("textSurface")) && (
            <button type="button" className="btn btn--sm" onClick={() => setField("text", result.safeText!)}>{x.fixText}</button>
          )}
        </>
      )}

      {!canApply && <p className="hint hint--err" role="status">{x.blocked}</p>}
      {applied && <p className="hint ok-text" role="status"><Icon name="check" size={14} /> {x.applied}</p>}
      <div className="row-actions appearance__actions">
        <button type="button" className="btn" onClick={() => { setRaw(base); close2(); }}>{x.cancel}</button>
        <button type="button" className="btn btn--primary" disabled={!canApply} aria-disabled={!canApply}
          onClick={() => { if (!canApply) return; saveCustom({ bg: raw.bg.toUpperCase(), surface: raw.surface.toUpperCase(), accent: raw.accent.toUpperCase(), text: raw.text.toUpperCase() }); setApplied(true); }}>{x.apply}</button>
      </div>
    </div>
  );
}
