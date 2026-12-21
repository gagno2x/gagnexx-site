import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLang } from "../i18n/useLang";
import { Steps } from "../demos/ui";

export { BotMessage, Channel, GxCard, Fields, DcButtons, Invoked, fairPick } from "../demos/ui";
export { useReport } from "../demos/bus";

/** Inline RU/EN text for scenario copy: tx("Текст", "Text"). */
export function useTx() {
  const { lang } = useLang();
  const tx = useCallback((ru: string, en: string) => (lang === "ru" ? ru : en), [lang]);
  return { tx, lang };
}

/**
 * Every scenario has the same shape: numbered steps and controls first, the bot's answer under them.
 * It sits in a size container, so it reads the same inside a graph card (narrow) and on the demo page (wide).
 */
export function Frame({ steps, step, controls, children, note }: { steps: string[]; step: number; controls: ReactNode; children: ReactNode; note?: ReactNode }) {
  return (
    <div className="scn">
      <div className="scn__ctl">
        <Steps items={steps} current={step} />
        {controls}
        {note && <p className="hint">{note}</p>}
      </div>
      <div className="scn__out">{children}</div>
    </div>
  );
}

/** A labelled choice row: radio buttons that look like chips. */
export function Choice<T extends string | number>({ label, value, options, onChange, disabled }: {
  label: string; value: T; options: { v: T; label: ReactNode }[]; onChange: (v: T) => void; disabled?: boolean;
}) {
  return (
    <fieldset className="choice" disabled={disabled}>
      <legend className="label">{label}</legend>
      <div className="choice__row" role="radiogroup" aria-label={label}>
        {options.map((o) => (
          <button key={String(o.v)} type="button" role="radio" aria-checked={value === o.v} className="pick" onClick={() => onChange(o.v)}>{o.label}</button>
        ))}
      </div>
    </fieldset>
  );
}

/** A text field with a visible label. */
export function TextField({ id, label, value, onChange, max = 120, hint, error, placeholder }: {
  id: string; label: string; value: string; onChange: (v: string) => void; max?: number; hint?: string; error?: string | null; placeholder?: string;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input id={id} className="input" value={value} maxLength={max} placeholder={placeholder} autoComplete="off" spellCheck={false}
        aria-invalid={!!error} aria-describedby={hint || error ? `${id}-h` : undefined} onChange={(e) => onChange(e.target.value)} />
      {(hint || error) && <span id={`${id}-h`} className={`hint ${error ? "hint--err" : ""}`}>{error ?? hint}</span>}
    </div>
  );
}

/** A private reply only the person who pressed the button sees. */
export function Ephemeral({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "err" | "ok" }) {
  const { tx } = useTx();
  return (
    <div className={`eph eph--${tone}`} role="status">
      <span className="eph__tag">{tx("Видно только вам", "Only you can see this")}</span>
      <div>{children}</div>
    </div>
  );
}

/** Seconds left on a demo timer. The demo clock runs `speed` times faster than real time. */
export function useCountdown(speed = 10) {
  const [left, setLeft] = useState(0);
  const end = useRef(0);
  useEffect(() => {
    if (left <= 0) return;
    const id = setInterval(() => {
      const rest = Math.max(0, Math.ceil(((end.current - Date.now()) * speed) / 1000));
      setLeft(rest);
    }, 100);
    return () => clearInterval(id);
  }, [left, speed]);
  const start = useCallback((seconds: number) => { end.current = Date.now() + (seconds * 1000) / speed; setLeft(seconds); }, [speed]);
  return { left, start, running: left > 0 };
}

/** Short highlight that replays whenever `key` changes. */
export function useFlash(key: unknown, ms = 1400) {
  const [on, setOn] = useState(false);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setOn(true);
    const id = setTimeout(() => setOn(false), ms);
    return () => clearTimeout(id);
  }, [key, ms]);
  return on;
}
