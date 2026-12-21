import { useRef, useState } from "react";
import { Icon } from "../components/Icon";
import { Frame, useCountdown, useFlash, useReport, useTx } from "./kit";

/** The bot's real curve (levels/xp.ts): XP from level n to n+1. */
export const xpToNext = (n: number) => 5 * n * n + 50 * n + 100;
export function levelFromXp(xp: number) {
  let level = 0, rest = Math.max(0, xp);
  while (rest >= xpToNext(level)) { rest -= xpToNext(level); level++; }
  return { level, current: rest, needed: xpToNext(level) };
}
export const totalFor = (level: number) => { let t = 0; for (let n = 0; n < level; n++) t += xpToNext(n); return t; };

/** Demo rewards, as a server would set them with /levels reward. */
export const REWARDS = [
  { level: 2, role: { ru: "Активный", en: "Active" } },
  { level: 4, role: { ru: "Ветеран", en: "Veteran" } },
  { level: 6, role: { ru: "Легенда", en: "Legend" } },
];
/** Message XP and cooldown from levels/xp.ts. Voice: 8 XP a minute. */
const MSG = { min: 15, max: 25, cooldown: 60 };
const VOICE_PER_MIN = 8, VOICE_MIN = 10;
const START = totalFor(1) + 120;

/**
 * "Your progress": no list of people. Message and Voice add demo XP by the bot's rules; the card shows what's left
 * to the next level, the message cooldown and which role opens next. A level-up lights the Levels → Roles link.
 */
export function LevelsScenario() {
  const { tx, lang } = useTx();
  const bus = useReport("levels", 3);
  const [xp, setXp] = useState(START);
  const [log, setLog] = useState<string | null>(null);
  const [roles, setRoles] = useState<number[]>([]);
  const cd = useCountdown(10);
  const lv = levelFromXp(xp);
  const fresh = useFlash(roles.length);
  const lastLevel = useRef(lv.level);
  const next = REWARDS.find((r) => r.level > lv.level);
  const pct = Math.round((lv.current / lv.needed) * 100);
  const fmt = (n: number) => n.toLocaleString(lang === "ru" ? "ru-RU" : "en-US");
  const [step, setStep] = useState(0);

  const gain = (amount: number, text: string) => {
    const after = xp + amount;
    const nl = levelFromXp(after).level;
    setXp(after);
    setLog(text);
    let s = Math.max(step, 1);
    if (nl > lastLevel.current) {
      const unlocked = REWARDS.filter((r) => r.level > lastLevel.current && r.level <= nl).map((r) => r.level);
      if (unlocked.length) { setRoles((r) => [...r, ...unlocked]); bus.light("levels-roles"); }
      s = 3;
      lastLevel.current = nl;
    } else if (s < 2) s = 2;
    setStep(s); bus.step(s);
  };
  const message = () => {
    const a = new Uint32Array(1); crypto.getRandomValues(a);
    const amount = MSG.min + (a[0]! % (MSG.max - MSG.min + 1));
    cd.start(MSG.cooldown);
    gain(amount, tx(`Сообщение: +${amount} XP`, `Message: +${amount} XP`));
  };
  const voice = () => {
    bus.light("voice-levels");
    gain(VOICE_PER_MIN * VOICE_MIN, tx(`${VOICE_MIN} мин в голосе: +${VOICE_PER_MIN * VOICE_MIN} XP`, `${VOICE_MIN} min in voice: +${VOICE_PER_MIN * VOICE_MIN} XP`));
  };

  return (
    <Frame step={step}
      steps={[tx("Выбери действие", "Pick an action"), tx("Получи опыт", "Earn XP"), tx("Новый уровень и роль", "New level and role")]}
      note={tx(`Сообщение даёт ${MSG.min}–${MSG.max} XP не чаще раза в ${MSG.cooldown} с. Голос — ${VOICE_PER_MIN} XP в минуту, если в канале минимум двое. В демо время идёт в 10 раз быстрее.`,
        `A message gives ${MSG.min}–${MSG.max} XP at most once per ${MSG.cooldown}s. Voice gives ${VOICE_PER_MIN} XP a minute with at least two people in the channel. The demo clock runs 10× faster.`)}
      controls={
        <div className="row-actions">
          <button type="button" className="btn btn--primary" onClick={message} disabled={cd.running} aria-describedby="lv-cd">
            <Icon name="chat" size={16} /> {tx("Сообщение", "Message")}
          </button>
          <button type="button" className="btn" onClick={voice}><Icon name="voice" size={16} /> {tx("Голосовая активность", "Voice activity")}</button>
          <span id="lv-cd" className="small muted" aria-live="polite">{cd.running ? tx(`Кулдаун: ещё ${cd.left} с`, `Cooldown: ${cd.left}s left`) : tx("Кулдаун не действует", "No cooldown")}</span>
        </div>
      }>
      <section className="prog" aria-label={tx("Ваш прогресс", "Your progress")}>
        <header className="prog__head">
          <span className="prog__title">{tx("Ваш прогресс", "Your progress")}</span>
          <span className="prog__lvl">{tx("Уровень", "Level")} <strong>{lv.level}</strong></span>
        </header>
        <div className="meter meter--lg" role="meter" aria-valuemin={0} aria-valuemax={lv.needed} aria-valuenow={lv.current}
          aria-label={tx(`${lv.current} из ${lv.needed} XP до уровня ${lv.level + 1}`, `${lv.current} of ${lv.needed} XP to level ${lv.level + 1}`)}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <p className="prog__left">{tx(`До уровня ${lv.level + 1}: ${fmt(lv.needed - lv.current)} XP`, `To level ${lv.level + 1}: ${fmt(lv.needed - lv.current)} XP`)}
          <span className="muted"> · {tx("всего", "total")} {fmt(xp)} XP</span></p>
        {log && <p className="prog__log" aria-live="polite">{log}</p>}
        <div className="prog__next">
          {next ? <>{tx("Следующая роль", "Next role")}: <span className="rolechip">@{next.role[lang]}</span> {tx(`на уровне ${next.level}`, `at level ${next.level}`)}</>
            : tx("Все роли демо открыты", "All demo roles unlocked")}
        </div>
        {roles.length > 0 && (
          <div className={`prog__roles ${fresh ? "is-fresh" : ""}`} aria-live="polite">
            <span className="label">{tx("Ваши роли", "Your roles")}</span>
            {roles.map((r) => <span key={r} className="rolechip rolechip--got">@{REWARDS.find((x) => x.level === r)!.role[lang]}</span>)}
          </div>
        )}
      </section>
      <table className="thresholds">
        <caption className="label">{tx("Пороги и награды", "Thresholds and rewards")}</caption>
        <thead><tr><th scope="col">{tx("Уровень", "Level")}</th><th scope="col">{tx("Всего XP", "Total XP")}</th><th scope="col">{tx("Роль", "Role")}</th></tr></thead>
        <tbody>
          {REWARDS.map((r) => (
            <tr key={r.level} className={lv.level >= r.level ? "is-got" : ""}>
              <td>{r.level}</td><td>{fmt(totalFor(r.level))}</td><td><span className="rolechip">@{r.role[lang]}</span>{lv.level >= r.level && <Icon name="check" size={14} />}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Frame>
  );
}
