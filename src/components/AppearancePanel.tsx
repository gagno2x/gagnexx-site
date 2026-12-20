import { useEffect, useId, useMemo, useState, type CSSProperties } from "react";
import { useLang } from "../i18n/useLang";
import { PRESET_IDS, useTheme, type CustomColors, type Palette, type PresetId } from "../theme/ThemeProvider";
import { Icon } from "./Icon";
import { BotAvatar } from "./Brand";

const FIELDS: (keyof CustomColors)[] = ["bg", "surface", "accent", "text"];
const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v);

/** Inline CSS variables so a preview renders in its own palette, independent of the page theme. */
function vars(p: Palette, ink: string): CSSProperties {
  return { "--pv-bg": p.bg, "--pv-surface": p.surface, "--pv-raised": p.raised, "--pv-line": p.line, "--pv-text": p.text, "--pv-text2": p.text2, "--pv-accent": p.accent, "--pv-ink": ink } as CSSProperties;
}
const inkFor = (accent: string, contrast: (a: string, b: string) => number) => (contrast("#0B0C10", accent) >= contrast("#FFFFFF", accent) ? "#0B0C10" : "#FFFFFF");

/**
 * Appearance: one tap on a palette changes background, panels, buttons, the map and the demos at once and saves it.
 * Your own colours live behind a disclosure, with contrast checks before saving.
 */
export function AppearancePanel() {
  const { t } = useLang();
  const a = t.appearance;
  const { appearance, tokens, choose, saveCustom, reset, api } = useTheme();
  const start: CustomColors = appearance.custom ?? { bg: tokens.bg, surface: tokens.surface, accent: tokens.accent, text: tokens.text };
  const [draft, setDraft] = useState<CustomColors>(start);
  const [raw, setRaw] = useState<CustomColors>(start);
  const [saved, setSaved] = useState(false);
  const id = useId();

  useEffect(() => { if (!saved) return; const x = setTimeout(() => setSaved(false), 1800); return () => clearTimeout(x); }, [saved]);
  const result = useMemo(() => (api && FIELDS.every((f) => isHex(draft[f])) ? api.fromCustom(draft) : null), [api, draft]);

  const setField = (f: keyof CustomColors, v: string) => {
    const next = v.startsWith("#") ? v : `#${v}`;
    setRaw((r) => ({ ...r, [f]: next }));
    if (isHex(next)) setDraft((d) => ({ ...d, [f]: next.toUpperCase() }));
  };

  return (
    <div className="appearance">
      <div className="palettes" role="radiogroup" aria-label={a.palettes}>
        {PRESET_IDS.map((pid: PresetId) => {
          const p = api?.PRESETS[pid];
          const on = appearance.theme === pid;
          return (
            <button key={pid} type="button" role="radio" aria-checked={on} className="palette" onClick={() => choose(pid)}>
              <span className="palette__sw" aria-hidden="true">
                {p && [p.bg, p.raised, p.accent].map((c, i) => <span key={i} style={{ background: c }} />)}
              </span>
              <span className="palette__txt"><strong>{a.presets[pid]}</strong><span>{a.presetHint[pid]}</span></span>
              <span className="palette__mark" aria-hidden="true">{on && <Icon name="check" size={16} />}</span>
            </button>
          );
        })}
      </div>

      <details className="custom" open={appearance.theme === "custom" || undefined}>
        <summary className="custom__sum">{a.customTab}{appearance.theme === "custom" && <span className="chip">{a.saved}</span>}</summary>
        <div className="custom__body">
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
                  <BotAvatar size={36} />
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
          <button type="button" className="btn btn--text btn--sm appearance__reset" onClick={reset}>
            <Icon name="reset" size={16} /> {a.reset}
          </button>
        </div>
      </details>
    </div>
  );
}
