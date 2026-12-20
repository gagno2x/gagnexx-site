import { useEffect, useId, useRef, useState } from "react";
import { useLang } from "../i18n/useLang";
import { PRESET_IDS, useTheme, type Mode } from "../theme/ThemeProvider";
import { Icon } from "./Icon";

export function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { t } = useLang();
  const { appearance, tokens, set, reset, presets } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const [hex, setHex] = useState(appearance.custom);
  const [hexErr, setHexErr] = useState(false);
  const id = useId();

  useEffect(() => { setHex(appearance.custom); }, [appearance.custom]);

  useEffect(() => {
    const el = ref.current;
    el?.querySelector<HTMLElement>("button, input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key !== "Tab" || !el) return;
      const f = [...el.querySelectorAll<HTMLElement>("button:not([disabled]), input")];
      if (!f.length) return;
      const first = f[0]!, last = f[f.length - 1]!;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    const onDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (el && !el.contains(target) && !target.closest('[aria-haspopup="dialog"]')) onClose();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, [onClose]);

  const modes: { v: Mode; label: string; icon: "monitor" | "moon" | "sun" }[] = [
    { v: "system", label: t.settings.system, icon: "monitor" },
    { v: "dark", label: t.settings.dark, icon: "moon" },
    { v: "light", label: t.settings.light, icon: "sun" },
  ];

  const applyHex = (value: string) => {
    const v = value.trim().startsWith("#") ? value.trim() : `#${value.trim()}`;
    if (/^#[0-9a-fA-F]{6}$/.test(v)) { setHexErr(false); set({ accent: "custom", custom: v.toUpperCase() }); }
    else setHexErr(true);
  };

  const ratio = tokens.accentContrast.toFixed(1);
  const adjusted = tokens.accentText.toUpperCase() !== tokens.accent.toUpperCase();

  return (
    <div ref={ref} className="settings panel" role="dialog" aria-modal="false" aria-labelledby={`${id}-t`}>
      <div className="settings__head">
        <h2 id={`${id}-t`} className="settings__title">{t.settings.title}</h2>
        <button type="button" className="btn btn--icon btn--sm btn--ghost" aria-label={t.settings.close} onClick={onClose}><Icon name="close" /></button>
      </div>

      <fieldset className="settings__group">
        <legend className="label">{t.settings.theme}</legend>
        <div className="seg seg--full" role="radiogroup" aria-label={t.settings.theme}>
          {modes.map((m) => (
            <button key={m.v} type="button" role="radio" aria-checked={appearance.mode === m.v} onClick={() => set({ mode: m.v })}>
              <span className="lamp" /> <Icon name={m.icon} size={16} /> {m.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="settings__group">
        <legend className="label">{t.settings.accent}</legend>
        <div className="swatches" role="radiogroup" aria-label={t.settings.accent}>
          {PRESET_IDS.map((p) => {
            const color = presets?.[p][tokens.mode] ?? "#B39BFF";
            return (
              <button key={p} type="button" role="radio" aria-checked={appearance.accent === p} className="swatch" onClick={() => set({ accent: p })}>
                <span className="swatch__dot" style={{ background: color }} />
                <span>{t.settings.presets[p]}</span>
              </button>
            );
          })}
        </div>
        <form className="hex" onSubmit={(e) => { e.preventDefault(); applyHex(hex); }}>
          <label className="field">
            <span>{t.settings.hexLabel}</span>
            <span className="hex__row">
              <span className="swatch__dot swatch__dot--lg" style={{ background: /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "transparent" }} aria-hidden="true" />
              <input className="input mono" value={hex} maxLength={7} spellCheck={false} autoComplete="off" aria-invalid={hexErr} aria-describedby={`${id}-hex`}
                onChange={(e) => { setHex(e.target.value); setHexErr(false); }} onBlur={() => hex !== appearance.custom && applyHex(hex)} />
              <button type="submit" className="btn btn--sm" aria-pressed={appearance.accent === "custom"}>{t.settings.custom}</button>
            </span>
          </label>
          <p id={`${id}-hex`} className={`small ${hexErr ? "text-err" : "muted"}`} aria-live="polite">
            {hexErr ? t.settings.hexInvalid : <>{t.settings.contrast(ratio)}. {adjusted ? t.settings.contrastAdjusted : t.settings.contrastOk}</>}
          </p>
        </form>
      </fieldset>

      <button type="button" className="btn btn--sm settings__reset" onClick={() => { reset(); setHexErr(false); }}>
        <Icon name="reset" size={16} /> {t.settings.reset}
      </button>
    </div>
  );
}
