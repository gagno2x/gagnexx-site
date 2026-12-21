import { useState } from "react";
import { Icon } from "../components/Icon";
import { BotMessage, Channel, Choice, Ephemeral, Frame, GxCard, TextField, useReport, useTx } from "./kit";

type Stage = 0 | 1 | 2 | 3 | 4;

/**
 * Topic → request → assignee → closed. A status lane shows where the ticket is, and an access table shows who can
 * see the private channel at each stage. The transcript is a separate staff-only action.
 */
export function TicketsScenario() {
  const { tx } = useTx();
  const bus = useReport("tickets", 4);
  const [topic, setTopic] = useState(0);
  const [subject, setSubject] = useState("");
  const [stage, setStage] = useState<Stage>(0);
  const [as, setAs] = useState<"member" | "staff">("member");
  const [tr, setTr] = useState<"none" | "denied" | "shown">("none");
  const topics = [tx("Поддержка", "Support"), tx("Баг", "Bug"), tx("Жалоба", "Report")];
  const go = (s: Stage) => { setStage(s); bus.step(s); };

  const lane = [tx("Тема", "Topic"), tx("Открыт", "Open"), tx("Назначен", "Assigned"), tx("Закрыт", "Closed")];
  const open = stage >= 2 && stage < 4;
  const access: [string, boolean][] = [
    ["@everyone", false],
    [tx("Вы (автор)", "You (opener)"), stage >= 2 && stage < 4],
    [tx("Стафф темы", "Topic staff"), stage >= 2],
  ];
  const subjectError = stage === 1 && subject.trim().length > 0 && subject.trim().length < 4 ? tx("Опиши чуть подробнее, хотя бы 4 символа.", "Add a bit more, at least 4 characters.") : null;

  return (
    <Frame step={Math.min(stage, 4)}
      steps={[tx("Тема", "Topic"), tx("Заявка", "Request"), tx("Ответственный", "Assignee"), tx("Закрытие", "Close")]}
      controls={
        <div className="ctl-stack">
          {stage === 0 && <>
            <Choice label={tx("Тема обращения", "Topic")} value={topic} onChange={setTopic} options={topics.map((t, i) => ({ v: i, label: t }))} />
            <button type="button" className="btn btn--primary" onClick={() => go(1)}>{tx("Открыть форму", "Open the form")}</button>
          </>}
          {stage === 1 && <>
            <TextField id="tk-subj" label={tx("Коротко о проблеме", "What's wrong, briefly")} value={subject} onChange={setSubject} max={100}
              placeholder={tx("Не приходит роль после правил", "The role doesn't arrive after the rules")} error={subjectError} />
            <button type="button" className="btn btn--primary" disabled={subject.trim().length < 4} onClick={() => { go(2); bus.light("tickets-setup"); }}>{tx("Отправить", "Submit")}</button>
          </>}
          {stage === 2 && <button type="button" className="btn btn--primary" onClick={() => go(3)}>{tx("Модератор берёт тикет", "A moderator claims it")}</button>}
          {stage === 3 && <button type="button" className="btn btn--primary" onClick={() => go(4)}>{tx("Закрыть тикет", "Close the ticket")}</button>}
          {stage === 4 && <>
            <Choice label={tx("Смотреть как", "View as")} value={as} onChange={(v) => { setAs(v); setTr("none"); }} options={[{ v: "member", label: tx("Автор", "Opener") }, { v: "staff", label: tx("Стафф", "Staff") }]} />
            <button type="button" className="btn" onClick={() => setTr(as === "staff" ? "shown" : "denied")}><Icon name="file" size={16} /> {tx("Транскрипт", "Transcript")}</button>
          </>}
        </div>
      }>
      <ol className="lane" aria-label={tx("Статус тикета", "Ticket status")}>
        {lane.map((l, i) => {
          const at = stage === 0 ? 0 : stage === 1 ? 0 : stage === 2 ? 1 : stage === 3 ? 2 : 3;
          return <li key={l} className={i < at ? "is-done" : i === at ? "is-now" : ""} aria-current={i === at ? "step" : undefined}>{l}</li>;
        })}
      </ol>
      <div className="access" aria-label={tx("Кто видит канал", "Who can see the channel")}>
        <p className="label">{tx("Кто видит канал", "Who can see the channel")} {stage >= 2 && <code className="cmd">#ticket-0001</code>}</p>
        <ul>
          {access.map(([who, can]) => (
            <li key={who} className={can ? "is-yes" : "is-no"}><Icon name={can ? "check" : "close"} size={14} /> {who}
              <span className="sr-only">{can ? tx(": видит", ": can see") : tx(": не видит", ": can't see")}</span></li>
          ))}
        </ul>
        {stage === 4 && <p className="small muted">{tx("После закрытия бот снял доступ у автора, старые ссылки перестали работать.", "On close the bot removed the opener's access, so old links stop working.")}</p>}
      </div>
      <Channel name={stage >= 2 ? "ticket-0001" : "support"}>
        {stage < 2 ? <p className="dc__empty">{stage === 0 ? tx("Выбери тему и открой форму.", "Pick a topic and open the form.") : tx("Заполни форму — бот создаст приватный канал.", "Fill in the form and the bot creates a private channel.")}</p> : (
          <BotMessage>
            <GxCard tone={stage === 4 ? "muted" : "accent"} title={<><Icon name="ticket" size={18} /> {tx("Тикет", "Ticket")} #1 · {topics[topic]}</>}
              foot={stage === 4 ? tx("Закрыт. Канал удалится автоматически.", "Closed. The channel is deleted automatically.") : tx("Статус меняют кнопки и /ticket", "Buttons and /ticket change the status")}>
              <p>{subject}</p>
              <p className="small muted">{tx("Ответственный", "Assignee")}: {stage >= 3 ? tx("Модератор", "Moderator") : tx("не назначен", "not assigned")}</p>
            </GxCard>
            {open && <p className="small">{tx("Стафф темы уже видит канал.", "Topic staff can see the channel already.")}</p>}
            {tr === "denied" && <Ephemeral tone="err">{tx("Транскрипт доступен только стаффу.", "Only staff can open the transcript.")}</Ephemeral>}
            {tr === "shown" && <Ephemeral tone="ok">{tx("Транскрипт тикета #1 · хранится ограниченный срок, потом удаляется.", "Ticket #1 transcript · kept for a limited time, then deleted.")}</Ephemeral>}
          </BotMessage>
        )}
      </Channel>
    </Frame>
  );
}
