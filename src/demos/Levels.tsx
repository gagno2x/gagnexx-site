import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { Avatar, BotMessage, Channel, GxCard, Invoked, Scenario } from "./ui";

/** Demo members with made-up XP. Level n needs 100·n² total XP in this demo. */
const BOARD = [
  { name: "Ana", xp: 4920 }, { name: "Luka", xp: 3610 }, { name: "Nika", xp: 2480 },
  { name: "Mariam", xp: 1730 }, { name: "Sandro", xp: 940 }, { name: "Giorgi", xp: 410 },
];
const levelOf = (xp: number) => Math.floor(Math.sqrt(xp / 100));
const need = (lvl: number) => 100 * lvl * lvl;

export function LevelsDemo() {
  const { t, lang } = useLang();
  const l = t.demo.levels;
  const [who, setWho] = useState(2);
  const [open, setOpen] = useState(false);
  const p = BOARD[who]!;
  const lvl = levelOf(p.xp);
  const from = need(lvl), to = need(lvl + 1);
  const pct = Math.round(((p.xp - from) / (to - from)) * 100);
  const fmt = (n: number) => n.toLocaleString(lang === "ru" ? "ru-RU" : "en-US");

  return (
    <Scenario steps={l.steps} current={open ? 2 : 0} controls={
      <div className="ctl-stack">
        <fieldset className="field-group">
          <legend className="label">{l.member}</legend>
          <div className="pick-list" role="radiogroup" aria-label={l.member}>
            {BOARD.map((b, i) => (
              <button key={b.name} type="button" role="radio" aria-checked={who === i} className="pick" onClick={() => { setWho(i); setOpen(false); }}>
                <Avatar name={b.name} size={24} /> {b.name}
              </button>
            ))}
          </div>
        </fieldset>
        <button type="button" className="btn btn--primary" onClick={() => setOpen(true)}>{l.rank}</button>
        <p className="hint">{l.note}</p>
      </div>
    }>
      <Channel name="bot-commands">
        {!open ? <p className="dc__empty">{l.rank}</p> : (
          <BotMessage>
            <Invoked who={p.name} cmd="/rank" />
            <div className="rank">
              <Avatar name={p.name} size={56} />
              <div className="rank__main">
                <p className="rank__name">{p.name}</p>
                <div className="rank__stats">
                  <span><span className="muted small">{l.place}</span><strong>#{who + 1}</strong></span>
                  <span><span className="muted small">{l.level}</span><strong>{lvl}</strong></span>
                  <span><span className="muted small">{l.xp}</span><strong>{fmt(p.xp)}</strong></span>
                </div>
                <div className="meter" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={l.next(to - p.xp)}><span style={{ width: `${pct}%` }} /></div>
                <p className="small muted">{l.next(to - p.xp)}</p>
              </div>
            </div>
            <GxCard title={<><Icon name="levels" size={18} /> {l.board}</>}>
              <ol className="board">
                {BOARD.map((b, i) => (
                  <li key={b.name} className={i === who ? "is-on" : ""} aria-current={i === who ? "true" : undefined}>
                    <span className="board__n">{i + 1}</span><Avatar name={b.name} size={22} /><span className="board__name">{b.name}</span>
                    <span className="board__lvl muted small">{l.level} {levelOf(b.xp)}</span><span className="board__xp">{fmt(b.xp)}</span>
                  </li>
                ))}
              </ol>
            </GxCard>
          </BotMessage>
        )}
      </Channel>
    </Scenario>
  );
}
