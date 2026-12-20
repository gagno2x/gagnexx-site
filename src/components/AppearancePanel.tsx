import { useEffect, useId, useMemo, useState, type CSSProperties } from "react";
import { useLang } from "../i18n/useLang";
import { DARK_PRESETS, LIGHT_PRESETS, useTheme, type CustomColors, type Mode, type Palette, type PresetId } from "../theme/ThemeProvider";
import { Icon } from "./Icon";
import { DzeMark } from "./Brand";

const FIELDS: (keyof CustomColors)[] = ["bg", "surface", "accent", "text"];
const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);

/** Inline CSS variables so a preview renders in its own palette, independent of the page theme. */
function vars(p: Palette, ink: string): CSSProperties {
  return { "--pv-bg": p.bg, "--pv-surface": p.surface, "--pv-raised": p.raised, "--pv-line": p.line, "--pv-text": p.text, "--pv-text2": p.text2, "--pv-accent": p.accent, "--pv-ink": ink } as CSSProperties;
}
const inkFor = (accent: string, contrast: (a: string, b: string) => number) => (contrast("#0B0C10", accent) >= contrast("#FFFFFF", accent) ? "#0B0C10" : "#FFFFFF");

function MiniPreview({ p, ink, name, id }: { p: Palette; ink: string; name: string; id?: string }) {
  return (
    <span className={`pv ${id === "obsidian" ? "pv--obsidian" : ""}`} style={vars(p, ink)} aria-hidden="true">
      <span className="pv__bar" />
      <svg className="pv__shard" viewBox="0 0 100 70" preserveAspectRatio="xMaxYMid slice"><path d="M20 70C26 44 42 24 66 14L104 2V70Z" fill="#030405" /><path d="M40 70C48 52 62 42 82 38L104 36V70Z" fill="#111319" /><path d="M20 70C26 44 42 24 66 14L104 2" fill="none" stroke="#DCE2EC" strokeWidth="1.4" /><path d="M48 54C60 46 74 44 92 44" fill="none" stroke="#B7A8F1" strokeWidth="1" opacity="0.6" /></svg>
      <span className="pv__card">
        <span className="pv__name">{name}</span>
        <span className="pv__line" />
        <span className="pv__btn" />
      </span>
    </span>
  );
}

export function AppearancePanel() {
  const { t } = useLang();
  const a = t.appearance;
  const { appearance, tokens, setMode, choose, saveCustom, reset, api } = useTheme();
  const [tab, setTab] = useState<"presets" | "custom">(appearance.custom && tokens.id === "custom" ? "custom" : "presets");
  const start: CustomColors = appearance.custom ?? { bg: tokens.bg, surface: tokens.surface, accent: tokens.accent, text: tokens.text };
  const [draft, setDraft] = useState<CustomColors>(start);
  const [raw, setRaw] = useState<CustomColors>(start);
  const [saved, setSaved] = useState(false);
  const id = useId();

  useEffect(() => { if (!saved) return; const x = setTimeout(() => setSaved(false), 1800); return () => clearTimeout(x); }, [saved]);

  const result = useMemo(() => (api && FIELDS.every((f) => isHex(draft[f])) ? api.fromCustom(draft) : null), [api, draft]);
  const modes: { v: Mode }[] = [{ v: "system" }, { v: "light" }, { v: "dark" }];
  const activeId = tokens.id;

  const setField = (f: keyof CustomColors, v: string) => {
    const next = v.startsWith("#") ? v : `#${v}`;
    setRaw((r) => ({ ...r, [f]: next }));
    if (isHex(next)) setDraft((d) => ({ ...d, [f]: next.toUpperCase() }));
  };

  const presetCard = (pid: PresetId) => {
    const p = api?.PRESETS[pid];
    const on = activeId === pid;
    return (
      <button key={pid} type="button" role="radio" aria-checked={on} className="preset" onClick={() => choose(pid)}>
        {p && api && <MiniPreview p={p} ink={inkFor(p.accent, api.contrast)} name={a.presets[pid]} id={pid} />}
        <span className="preset__meta"><strong>{a.presets[pid]}</strong><span>{a.presetHint[pid]}</span></span>
      </button>
    );
  };

  return (
    <div className="appearance">
      <fieldset className="field-group">
        <legend className="label">{a.mode}</legend>
        <div className="seg seg--full" role="radiogroup" aria-label={a.mode}>
          {modes.map((m) => (
            <button key={m.v} type="button" role="radio" aria-checked={appearance.mode === m.v} onClick={() => setMode(m.v)}>
              {a.modes[m.v]}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="tabs" role="tablist" aria-label={a.title}>
        <button type="button" role="tab" id={`${id}-tp`} aria-controls={`${id}-pp`} aria-selected={tab === "presets"} onClick={() => setTab("presets")}>{a.presetsTab}</button>
        <button type="button" role="tab" id={`${id}-tc`} aria-controls={`${id}-pc`} aria-selected={tab === "custom"} onClick={() => setTab("custom")}>{a.customTab}</button>
      </div>

      {tab === "presets" ? (
        <div role="tabpanel" id={`${id}-pp`} aria-labelledby={`${id}-tp`} className="appearance__panel">
          <p className="label">{a.darkGroup}</p>
          <div className="presets" role="radiogroup" aria-label={a.darkGroup}>{DARK_PRESETS.map(presetCard)}</div>
          <p className="label">{a.lightGroup}</p>
          <div className="presets" role="radiogroup" aria-label={a.lightGroup}>{LIGHT_PRESETS.map(presetCard)}</div>
        </div>
      ) : (
        <div role="tabpanel" id={`${id}-pc`} aria-labelledby={`${id}-tc`} className="appearance__panel">
          <div className="custom-grid">
            {FIELDS.map((f) => (
              <div key={f} className="field">
                <label htmlFor={`${id}-${f}`}>{a.fields[f]}</label>
                <span className="color-input">
                  <input type="color" aria-label={`${a.fields[f]}: palette`} value={draft[f]} onChange={(e) => setField(f, e.target.value)} />
                  <input id={`${id}-${f}`} className="input mono" value={raw[f]} maxLength={7} spellCheck={false} autoComplete="off" inputMode="text"
                    aria-invalid={!isHex(raw[f])} aria-describedby={`${id}-${f}-h`} onChange={(e) => setField(f, e.target.value.trim())} />
                </span>
                <span id={`${id}-${f}-h`} className={`hint ${isHex(raw[f]) ? "" : "hint--err"}`}>{isHex(raw[f]) ? a.hexHint : a.invalidHex}</span>
              </div>
            ))}
          </div>

          {result && api && (
            <>
              <p className="label">{a.preview}</p>
              <div className="live-preview" style={vars(result.palette, inkFor(result.palette.accent, api.contrast))}>
                <div className="lp__card">
                  <DzeMark size={36} />
                  <div>
                    <p className="lp__name">Gagnidze <span className="lp__tag">BOT</span></p>
                    <p className="lp__sub">{t.profile.server("Gagnex")}</p>
                  </div>
                </div>
                <button type="button" tabIndex={-1} className="lp__btn">{a.sampleButton}</button>
                <code className="lp__cmd">/giveaway start prize:Nitro</code>
              </div>
              <ul className="checks">
                {result.checks.map((c) => (
                  <li key={c.id} className={c.ok ? "is-ok" : "is-bad"}>
                    <Icon name={c.ok ? "check" : "alert"} size={16} />
                    <span>{a.checks[c.id]}</span>
                    <span className="checks__r">{c.ratio.toFixed(1)}:1{c.ok ? "" : ` · ${a.need(c.min)}`}</span>
                  </li>
                ))}
              </ul>
              {!result.ok && <p className="hint hint--err" role="status">{a.fixHint}</p>}
              <div className="row-actions">
                {result.safeText && result.checks.some((c) => !c.ok && c.id.startsWith("text")) && (
                  <button type="button" className="btn btn--sm" onClick={() => setField("text", result.safeText!)}>{a.fixText}</button>
                )}
                <button type="button" className="btn btn--primary btn--sm" disabled={!result.ok} onClick={() => { saveCustom(draft); setSaved(true); }}>
                  {saved ? <><Icon name="check" size={16} /> {a.saved}</> : a.save}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <button type="button" className="btn btn--quiet btn--sm appearance__reset" onClick={() => { reset(); setTab("presets"); }}>
        <Icon name="reset" size={16} /> {a.reset}
      </button>
    </div>
  );
}
