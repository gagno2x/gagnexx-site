import { useState } from "react";
import { BotMessage, Channel, Choice, DcButtons, Ephemeral, Frame, GxCard, useReport, useTx } from "./kit";

/** Statuses from suggestions/index.ts. Done and Rejected close voting. */
const STATUS = {
  PENDING: { ru: "На рассмотрении", en: "Under review", icon: "🗳️", tone: "accent" },
  ACCEPTED: { ru: "Принято", en: "Accepted", icon: "✅", tone: "ok" },
  IN_PROGRESS: { ru: "В работе", en: "In progress", icon: "🛠️", tone: "accent" },
  DONE: { ru: "Готово", en: "Done", icon: "🎉", tone: "ok" },
  REJECTED: { ru: "Отклонено", en: "Rejected", icon: "❌", tone: "err" },
} as const;
type S = keyof typeof STATUS;

/** A vote changes the counter and the bar; a staff action changes the idea's status. */
export function SuggestionsScenario() {
  const { tx, lang } = useTx();
  const bus = useReport("suggestions", 3);
  const [mine, setMine] = useState<0 | 1 | -1>(0);
  const [status, setStatus] = useState<S>("PENDING");
  const [staff, setStaff] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const base = { up: 12, down: 3 };
  const up = base.up + (mine === 1 ? 1 : 0), down = base.down + (mine === -1 ? 1 : 0);
  const closed = status === "DONE" || status === "REJECTED";
  const step = status !== "PENDING" ? 3 : mine !== 0 ? 2 : 1;
  const vote = (v: 1 | -1) => {
    if (closed) { setMsg(tx("Голосование закрыто.", "Voting is closed.")); return; }
    setMsg(null);
    setMine((m) => (m === v ? 0 : v));
    bus.step(2);
  };
  const st = STATUS[status];
  const pct = Math.round((up / (up + down)) * 100);

  return (
    <Frame step={step}
      steps={[tx("Идея", "Idea"), tx("Голос", "Vote"), tx("Решение стаффа", "Staff decision")]}
      note={tx("Повторное нажатие той же кнопки убирает голос, другая — переключает.", "Pressing the same button again removes your vote; the other one switches it.")}
      controls={
        <div className="ctl-stack">
          <label className="check"><input type="checkbox" checked={staff} onChange={(e) => setStaff(e.target.checked)} /> {tx("Я стафф", "I'm staff")}</label>
          {staff && <Choice label={tx("Статус идеи", "Status")} value={status} onChange={(v) => { setStatus(v); bus.step(3); }}
            options={(Object.keys(STATUS) as S[]).map((k) => ({ v: k, label: `${STATUS[k].icon} ${STATUS[k][lang]}` }))} />}
        </div>
      }>
      <Channel name="ideas">
        <BotMessage>
          <GxCard tone={st.tone} title={tx("Идея #3 · Канал для скриншотов", "Idea #3 · A channel for screenshots")} foot={`${st.icon} ${st[lang]}`}>
            <p>{tx("Сделать отдельный канал, куда бот складывает лучшие скриншоты недели.", "A separate channel where the bot collects the week's best screenshots.")}</p>
            <div className="votes">
              <span>👍 <strong>{up}</strong></span>
              <div className="votebar" role="img" aria-label={tx(`${pct}% за`, `${pct}% in favour`)}><span style={{ width: `${pct}%` }} /></div>
              <span>👎 <strong>{down}</strong></span>
            </div>
          </GxCard>
          <DcButtons>
            <button type="button" className={`dcbtn ${mine === 1 ? "dcbtn--primary" : ""}`} aria-pressed={mine === 1} onClick={() => vote(1)} disabled={closed}>👍 {tx("За", "For")}</button>
            <button type="button" className={`dcbtn ${mine === -1 ? "dcbtn--primary" : ""}`} aria-pressed={mine === -1} onClick={() => vote(-1)} disabled={closed}>👎 {tx("Против", "Against")}</button>
          </DcButtons>
          {(msg || closed) && <Ephemeral>{msg ?? tx("Голосование закрыто: у идеи итоговый статус.", "Voting is closed: the idea has a final status.")}</Ephemeral>}
        </BotMessage>
      </Channel>
    </Frame>
  );
}
