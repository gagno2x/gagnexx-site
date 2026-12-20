import type { ReactNode } from "react";
import { DzeMark } from "../components/Brand";
import { useLang } from "../i18n/useLang";

export const PEOPLE = ["Nika", "Luka", "Mariam", "Sandro", "Ana", "Giorgi"] as const;
export const STAFF = ["Mariam", "Sandro"] as const;
const HUES = ["#4F7BE8", "#C9772E", "#2E9A73", "#A957C0", "#C4434E", "#7A8A2E"];

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const i = Math.max(0, PEOPLE.indexOf(name as (typeof PEOPLE)[number]));
  return <span className="avatar" style={{ width: size, height: size, background: HUES[i % HUES.length] }} aria-hidden="true">{name.slice(0, 1)}</span>;
}

export function Channel({ name, children, live = true }: { name: string; children: ReactNode; live?: boolean }) {
  const { t } = useLang();
  return (
    <section className="dc" aria-label={`${t.demo.channel} ${name}`}>
      <header className="dc__head"><span className="dc__hash" aria-hidden="true">#</span>{name}</header>
      <div className="dc__body" aria-live={live ? "polite" : undefined}>{children}</div>
    </section>
  );
}

export function BotMessage({ children, time = "12:04" }: { children: ReactNode; time?: string }) {
  const { t } = useLang();
  return (
    <article className="msg">
      <span className="avatar avatar--bot" aria-hidden="true"><DzeMark size={26} /></span>
      <div className="msg__main">
        <p className="msg__meta"><strong>Gagnidze</strong><span className="tag-bot tag-bot--sm">{t.demo.bot}</span><time>{time}</time></p>
        {children}
      </div>
    </article>
  );
}

export function UserMessage({ name, children, time = "12:03" }: { name: string; children: ReactNode; time?: string }) {
  return (
    <article className="msg">
      <Avatar name={name} />
      <div className="msg__main">
        <p className="msg__meta"><strong>{name}</strong><time>{time}</time></p>
        <div className="msg__text">{children}</div>
      </div>
    </article>
  );
}

/** Slash command echo above a bot reply, like Discord's "used /command". */
export function Invoked({ who, cmd }: { who: string; cmd: string }) {
  return <p className="msg__invoked"><span className="msg__invoked-who">{who}</span> <code>{cmd}</code></p>;
}

export function GxCard({ tone = "accent", title, children, foot }: { tone?: "accent" | "ok" | "warn" | "err" | "muted"; title: ReactNode; children?: ReactNode; foot?: ReactNode }) {
  return (
    <div className={`gxcard gxcard--${tone}`}>
      <div className="gxcard__title">{title}</div>
      {children && <div className="gxcard__body">{children}</div>}
      {foot && <div className="gxcard__foot">{foot}</div>}
    </div>
  );
}

export function Fields({ items }: { items: [ReactNode, ReactNode][] }) {
  return <dl className="gxfields">{items.map(([k, v], i) => <div key={i}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
}

export function DcButtons({ children }: { children: ReactNode }) {
  return <div className="dcbtns">{children}</div>;
}

/** Progress of a scenario. Real sequence, so numbered. */
export function Steps({ items, current }: { items: string[]; current: number }) {
  const { lang } = useLang();
  return (
    <ol className="steps" aria-label={lang === "ru" ? `Шаг ${Math.min(current + 1, items.length)} из ${items.length}` : `Step ${Math.min(current + 1, items.length)} of ${items.length}`}>
      {items.map((s, i) => (
        <li key={i} className={i < current ? "is-done" : i === current ? "is-now" : ""} aria-current={i === current ? "step" : undefined}>
          <span className="steps__n" aria-hidden="true">{i < current ? "✓" : i + 1}</span><span>{s}</span>
        </li>
      ))}
    </ol>
  );
}

export function Select({ label, value, options, onChange, disabled, id }: { label: string; value: number; options: string[]; onChange: (i: number) => void; disabled?: boolean; id: string }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <span className="select-wrap">
        <select id={id} className="select" value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))}>
          {options.map((o, i) => <option key={o} value={i}>{o}</option>)}
        </select>
      </span>
    </div>
  );
}

/** Controls first, the bot's answer right under them. */
export function Scenario({ controls, children, steps, current }: { controls?: ReactNode; children: ReactNode; steps: string[]; current: number }) {
  return (
    <div className="scenario">
      <div className="scenario__controls">
        <Steps items={steps} current={current} />
        {controls}
      </div>
      <div className="scenario__result">{children}</div>
    </div>
  );
}

/** Uniform random pick using the browser's CSPRNG, like the bot does for winners. */
export function fairPick<T>(list: readonly T[]): T {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return list[a[0]! % list.length]!;
}
