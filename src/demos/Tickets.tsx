import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { BotMessage, Channel, DcButtons, Fields, GxCard, STAFF, Select, Steps, UserMessage } from "./ui";
import { Icon } from "../components/Icon";

type Status = "open" | "progress" | "closed";

export function TicketsDemo() {
  const { t } = useLang();
  const k = t.demo.tickets;
  const [topic, setTopic] = useState(0);
  const [opened, setOpened] = useState(false);
  const [assignee, setAssignee] = useState(0);
  const [assigned, setAssigned] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("open");
  const [rating, setRating] = useState<number | null>(null);
  const step = !opened ? 0 : status === "open" ? 1 : status === "progress" ? 2 : 3;
  const tone = status === "closed" ? "muted" : status === "progress" ? "warn" : "ok";

  return (
    <div className="scenario">
      <div className="scenario__side">
        <Steps items={[k.step1, k.step2, k.step3]} current={step} />
        <div className="ctl-stack">
          <Select label={k.topic} value={topic} options={k.topics} onChange={setTopic} disabled={opened} />
          {!opened && <button type="button" className="btn btn--primary" onClick={() => setOpened(true)}>{k.open}</button>}
          {opened && status !== "closed" && (
            <>
              <Select label={k.assignTo} value={assignee} options={[...STAFF]} onChange={setAssignee} />
              <button type="button" className="btn" onClick={() => { setAssigned(STAFF[assignee]!); setStatus("progress"); }}>{k.assign}</button>
              <button type="button" className="btn btn--danger" onClick={() => setStatus("closed")}>{k.close}</button>
            </>
          )}
          {status === "closed" && <button type="button" className="btn" onClick={() => { setStatus(assigned ? "progress" : "open"); setRating(null); }}>{k.reopen}</button>}
        </div>
      </div>

      <Channel name={opened ? `ticket-0042` : "support"} live>
        {!opened ? (
          <BotMessage>
            <GxCard title={<><Icon name="ticket" size={18} /> {k.panelTitle}</>}>
              <p>{k.panelText}</p>
            </GxCard>
            <DcButtons>
              {k.topics.map((tp, i) => (
                <button key={tp} type="button" className={`dcbtn ${i === topic ? "dcbtn--primary" : ""}`} onClick={() => { setTopic(i); setOpened(true); }}>{tp}</button>
              ))}
            </DcButtons>
          </BotMessage>
        ) : (
          <>
            <BotMessage>
              <GxCard tone={tone} title={<><Icon name="ticket" size={18} /> #0042 {k.topics[topic]}</>}>
                <Fields items={[
                  [k.status, <span key="s" className={`status status--${status}`}>{k.statuses[status]}</span>],
                  [k.author, t.demo.you],
                  [k.assignTo, assigned ?? k.nobody],
                  [k.priority, k.priorityNormal],
                ]} />
                <p>{k.firstMsg}</p>
              </GxCard>
              {status !== "closed" && (
                <DcButtons>
                  <button type="button" className="dcbtn" onClick={() => { setAssigned(STAFF[assignee]!); setStatus("progress"); }} disabled={!!assigned}>{k.assign}</button>
                  <button type="button" className="dcbtn dcbtn--danger" onClick={() => setStatus("closed")}>{k.close}</button>
                </DcButtons>
              )}
            </BotMessage>
            {assigned && status !== "closed" && <UserMessage name={assigned} time="12:06">👋</UserMessage>}
            {status === "closed" && (
              <BotMessage time="12:09">
                <GxCard tone="muted" title={k.statuses.closed}><p>{k.closedNote}</p></GxCard>
                <p className="small muted">{k.rate}</p>
                <DcButtons>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" className={`dcbtn ${rating === n ? "dcbtn--on" : ""}`} aria-pressed={rating === n} onClick={() => setRating(n)}>{"★".repeat(n)}</button>
                  ))}
                </DcButtons>
                {rating && <p className="small" role="status">{k.rated(rating)}</p>}
              </BotMessage>
            )}
          </>
        )}
      </Channel>
    </div>
  );
}
