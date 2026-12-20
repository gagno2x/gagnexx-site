import { useId, useRef, useState } from "react";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { BotMessage, Channel, DcButtons, Fields, GxCard, STAFF, Scenario, UserMessage } from "./ui";

type Status = "open" | "progress" | "closed";

/** topic → form → assignee → closed. The form opens inline, like Discord's modal over the panel. */
export function TicketsDemo({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const k = t.demo.tickets;
  const [topic, setTopic] = useState<number | null>(null);
  const [text, setText] = useState(k.formDefault);
  const [error, setError] = useState(false);
  const [sent, setSent] = useState<string | null>(null);
  const [assignee, setAssignee] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("open");
  const [rating, setRating] = useState<number | null>(null);
  const id = useId();
  const area = useRef<HTMLTextAreaElement>(null);
  const step = topic === null ? 0 : !sent ? 1 : status === "open" ? 2 : status === "progress" ? 2 : 4;

  const submit = () => {
    if (text.trim().length < 5) { setError(true); area.current?.focus(); return; }
    setError(false); setSent(text.trim());
  };

  const panel = (
    <BotMessage>
      <GxCard title={<><Icon name="ticket" size={18} /> {k.panelTitle}</>}><p>{k.panelText}</p></GxCard>
      <DcButtons>
        {k.topics.map((tp, i) => (
          <button key={tp} type="button" className={`dcbtn ${topic === i ? "dcbtn--primary" : ""}`} aria-pressed={topic === i} onClick={() => setTopic(i)}>{tp}</button>
        ))}
      </DcButtons>
      {topic !== null && !sent && (
        <form className="dc-modal" aria-labelledby={`${id}-f`} onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <p id={`${id}-f`} className="dc-modal__title">{k.formTitle}: {k.topics[topic]}</p>
          <label htmlFor={`${id}-t`}>{k.formLabel}</label>
          <textarea ref={area} id={`${id}-t`} className="input textarea" rows={compact ? 2 : 3} value={text} aria-invalid={error} aria-describedby={`${id}-h`} onChange={(e) => setText(e.target.value)} />
          <p id={`${id}-h`} className={`hint ${error ? "hint--err" : ""}`}>{error ? k.formError : k.formHint}</p>
          <div className="dcbtns">
            <button type="button" className="dcbtn" onClick={() => setTopic(null)}>{k.cancel}</button>
            <button type="submit" className="dcbtn dcbtn--primary">{k.send}</button>
          </div>
        </form>
      )}
    </BotMessage>
  );

  const ticket = sent && topic !== null && (
    <>
      <BotMessage>
        <GxCard tone={status === "closed" ? "muted" : status === "progress" ? "warn" : "ok"} title={<><Icon name="ticket" size={18} /> #0042 {k.topics[topic]}</>}>
          <Fields items={[
            [k.status, <span key="s" className={`status status--${status}`}>{k.statuses[status]}</span>],
            [k.author, t.demo.you],
            [k.assignTo, assignee ?? k.nobody],
          ]} />
          <blockquote className="quote">{sent}</blockquote>
        </GxCard>
        {status !== "closed" && (
          <DcButtons>
            {!assignee && STAFF.map((s) => (
              <button key={s} type="button" className="dcbtn" onClick={() => { setAssignee(s); setStatus("progress"); }}>{k.assign}: {s}</button>
            ))}
            {assignee && <button type="button" className="dcbtn dcbtn--danger" onClick={() => setStatus("closed")}>{k.close}</button>}
          </DcButtons>
        )}
        {status === "closed" && (
          <>
            <p className="muted small">{k.closedNote}</p>
            <p className="small">{k.rate}</p>
            <DcButtons>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" className={`dcbtn dcbtn--star ${rating === n ? "dcbtn--done" : ""}`} aria-pressed={rating === n} aria-label={`${n}/5`} onClick={() => setRating(n)}>{"★".repeat(n)}</button>
              ))}
              <button type="button" className="dcbtn" onClick={() => { setStatus("progress"); setRating(null); }}>{k.reopen}</button>
            </DcButtons>
            {rating && <p className="small ok-text" role="status">{k.rated(rating)}</p>}
          </>
        )}
      </BotMessage>
      {assignee && status !== "closed" && <UserMessage name={assignee} time="12:06">{k.assigned(assignee)} 👋</UserMessage>}
    </>
  );

  const body = <Channel name={sent ? "ticket-0042" : "support"}>{sent ? ticket : panel}</Channel>;
  if (compact) return body;
  return <Scenario steps={k.steps} current={step}>{body}</Scenario>;
}
