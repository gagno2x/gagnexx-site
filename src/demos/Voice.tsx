import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { Avatar, BotMessage, Channel, DcButtons, Fields, GxCard, Invoked, Select, Steps } from "./ui";
import { Icon } from "../components/Icon";

const FRIENDS = ["Nika", "Luka", "Ana"];

export function VoiceDemo() {
  const { t } = useLang();
  const v = t.demo.voice;
  const me = t.demo.you;
  const [room, setRoom] = useState(false);
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [limit, setLimit] = useState(0);
  const [locked, setLocked] = useState(false);
  const [owner, setOwner] = useState(me);
  const [to, setTo] = useState(0);
  const [edited, setEdited] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const members = [me, ...FRIENDS];
  const step = !room ? 0 : owner !== me ? 3 : edited && locked ? 2 : 1;
  const push = (s: string) => setLog((l) => [...l.slice(-3), s]);

  const create = () => {
    const n = v.roomDefault;
    setRoom(true); setName(n); setDraft(n);
  };

  return (
    <div className="scenario">
      <div className="scenario__side">
        <Steps items={[v.step1, v.step2, v.step3]} current={step} />
        <div className="ctl-stack">
          {!room ? (
            <button type="button" className="btn btn--primary" onClick={create}><Icon name="voice" size={18} /> {v.create}</button>
          ) : (
            <>
              <form className="field" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { setName(draft.trim().slice(0, 40)); setEdited(true); push(`/voice name ${draft.trim().slice(0, 40)}`); } }}>
                <label htmlFor="voice-name">{v.name}</label>
                <span className="row">
                  <input id="voice-name" className="input" value={draft} maxLength={40} onChange={(e) => setDraft(e.target.value)} disabled={owner !== me} />
                  <button type="submit" className="btn" disabled={owner !== me}>{v.rename}</button>
                </span>
              </form>
              <Select label={v.limit} value={limit} options={[v.noLimit, "2", "4", "5", "10"]} onChange={(i) => { setLimit(i); setEdited(true); push(`/voice limit ${i === 0 ? 0 : [0, 2, 4, 5, 10][i]}`); }} disabled={owner !== me} />
              <button type="button" className="btn" aria-pressed={locked} disabled={owner !== me} onClick={() => { setLocked((l) => !l); push(locked ? "/voice unlock" : "/voice lock"); }}>
                <span className="lamp" /> <Icon name="lock" size={16} /> {locked ? v.unlock : v.lock}
              </button>
              <Select label={v.transferTo} value={to} options={FRIENDS} onChange={setTo} disabled={owner !== me} />
              <button type="button" className="btn" disabled={owner !== me} onClick={() => { setOwner(FRIENDS[to]!); push(`/voice transfer @${FRIENDS[to]}`); }}>{v.transfer}</button>
            </>
          )}
        </div>
      </div>

      <div className="voice-view">
        <section className="vlist" aria-label={v.panel}>
          <p className="vlist__ch"><Icon name="voice" size={16} /> {v.lobby}</p>
          {room && (
            <div className="vlist__room">
              <p className="vlist__ch is-on"><Icon name={locked ? "lock" : "voice"} size={16} /> {name} <span className="muted small">{members.length}{limit ? `/${[0, 2, 4, 5, 10][limit]}` : ""}</span></p>
              <ul>
                {members.map((m) => (
                  <li key={m}><Avatar name={m === me ? "Giorgi" : m} size={22} /> {m}{m === owner && <span className="chip chip--tiny">{v.owner}</span>}</li>
                ))}
              </ul>
            </div>
          )}
          {!room && <p className="dc__empty small">{v.empty}</p>}
        </section>
        <Channel name="voice-panel" live>
          {room ? (
            <BotMessage>
              {log.length > 0 && <Invoked who={owner === me ? me : owner} cmd={log[log.length - 1]!} />}
              <GxCard title={<><Icon name="voice" size={18} /> {name}</>}>
                <Fields items={[
                  [v.owner, owner],
                  [v.limit, limit ? String([0, 2, 4, 5, 10][limit]) : v.noLimit],
                  [locked ? v.locked : v.open, locked ? "🔒" : "🔓"],
                  [v.members, String(members.length)],
                ]} />
              </GxCard>
              <DcButtons>
                <button type="button" className="dcbtn" aria-pressed={locked} disabled={owner !== me} onClick={() => { setLocked((l) => !l); push(locked ? "/voice unlock" : "/voice lock"); }}>{locked ? v.unlock : v.lock}</button>
              </DcButtons>
            </BotMessage>
          ) : <p className="dc__empty">{v.empty}</p>}
        </Channel>
      </div>
    </div>
  );
}
