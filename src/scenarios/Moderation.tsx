import { useState } from "react";
import { Icon } from "../components/Icon";
import { Choice, Frame, useReport, useTx, useFlash } from "./kit";

type Act = "warn" | "mute" | "kick" | "ban";
interface Case { n: number; act: Act; reason: number }

/** Pick an action and a reason → a log entry with a case number. A neutral badge and a role stand in for names. */
export function ModerationScenario() {
  const { tx } = useTx();
  const bus = useReport("moderation", 3);
  const [act, setAct] = useState<Act>("warn");
  const [reason, setReason] = useState(0);
  const [cases, setCases] = useState<Case[]>([]);
  const fresh = useFlash(cases.length);
  const acts: Record<Act, string> = { warn: tx("Предупреждение", "Warning"), mute: tx("Мут на 1 ч", "Mute for 1 h"), kick: tx("Кик", "Kick"), ban: tx("Бан", "Ban") };
  const reasons = [tx("Спам в общем чате", "Spam in general"), tx("Оскорбления", "Insults"), tx("Реклама чужого сервера", "Advertising another server")];
  const apply = () => { setCases((c) => [{ n: 41 + c.length + 1, act, reason }, ...c]); bus.step(3); };

  return (
    <Frame step={cases.length ? 3 : 1}
      steps={[tx("Действие", "Action"), tx("Причина", "Reason"), tx("Запись в журнале", "Log entry")]}
      note={tx("Бот проверяет права и иерархию ролей при каждом действии. Участник получает номер дела для апелляции.", "The bot checks permissions and role hierarchy on every action. The member gets a case number to appeal with.")}
      controls={
        <div className="ctl-stack">
          <p className="target"><span className="badge-neutral" aria-hidden="true"><Icon name="shield" size={14} /></span> {tx("Цель: участник с ролью @Новичок", "Target: a member with the @Newcomer role")}</p>
          <Choice label={tx("Действие", "Action")} value={act} onChange={(v) => { setAct(v); bus.step(1); }} options={(Object.keys(acts) as Act[]).map((k) => ({ v: k, label: acts[k] }))} />
          <Choice label={tx("Причина", "Reason")} value={reason} onChange={(v) => { setReason(v); bus.step(2); }} options={reasons.map((r, i) => ({ v: i, label: r }))} />
          <button type="button" className="btn btn--primary" onClick={apply}>{tx("Применить", "Apply")}</button>
        </div>
      }>
      <section className="journal" aria-label={tx("Журнал модерации", "Moderation log")}>
        <p className="label">#mod-log</p>
        {cases.length === 0 ? <p className="small muted">{tx("Записей пока нет.", "No entries yet.")}</p> : (
          <ol aria-live="polite">
            {cases.map((c, i) => (
              <li key={c.n} className={i === 0 && fresh ? "is-fresh" : ""}>
                <span className="journal__n">{tx("Дело", "Case")} #{c.n}</span>
                <span className="journal__act">{acts[c.act]}</span>
                <span className="journal__meta">{reasons[c.reason]} · {tx("цель: @Новичок · модератор: @Модератор", "target: @Newcomer · by: @Moderator")}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </Frame>
  );
}
