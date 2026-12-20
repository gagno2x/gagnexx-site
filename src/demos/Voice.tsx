import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { Avatar, BotMessage, Channel, DcButtons, Fields, GxCard, Invoked, Scenario, Select } from "./ui";

const FRIENDS = ["Nika", "Luka", "Ana"];
const LIMITS = [0, 2, 4, 5, 10];

export function VoiceDemo() {
  const { t } = useLang();
  const v = t.demo.voice;
  const me = t.demo.you;
  const [room, setRoom] = useState(false);
  const [name, setName] = useState(v.roomDefault);
  const [draft, setDraft] = useState(v.roomDefault);
  const [limit, setLimit] = useState(0);
  const [locked, setLocked] = useState(false);
  const [owner, setOwner] = useState(me);
  const [to, setTo] = useState(0);
  const [renamed, setRenamed] = useState(false);
  const [limited, setLimited] = useState(false);
  const [lockedOnce, setLockedOnce] = useState(false);
  const [last, setLast] = useState<string | null>(null);
  const mine = owner === me;
  // create → rename → limit → lock → transfer
  const step = !room ? 0 : !mine ? 5 : lockedOnce ? 4 : limited ? 3 : renamed ? 2 : 1;

  return (
    <Scenario steps={v.steps} current={step} controls={room ? (
      <div className="ctl-stack">
        <form className="field" onSubmit={(e) => { e.preventDefault(); const n = draft.trim().slice(0, 40); if (n) { setName(n); setRenamed(true); setLast(`/voice name ${n}`); } }}>
          <label htmlFor="voice-name">{v.name}</label>
          <span className="row">
            <input id="voice-name" className="input" value={draft} maxLength={40} onChange={(e) => setDraft(e.target.value)} disabled={!mine} />
            <button type="submit" className="btn" disabled={!mine}>{v.rename}</button>
          </span>
        </form>
        <Select id="voice-limit" label={v.limit} value={limit} options={[v.noLimit, "2", "4", "5", "10"]} disabled={!mine}
          onChange={(i) => { setLimit(i); setLimited(true); setLast(i ? `/voice limit ${LIMITS[i]}` : "/voice limit 0"); }} />
        <Select id="voice-to" label={v.transferTo} value={to} options={FRIENDS} onChange={setTo} disabled={!mine} />
        <p className={`control ${mine ? "" : "control--lost"}`} role="status">
          <strong>{v.control(mine ? me : owner)}</strong>
          {!mine && <span>{v.whyLocked(owner)}</span>}
        </p>
      </div>
    ) : undefined}>
      <div className="voice-view">
        <section className="vlist" aria-label={v.members}>
          <p className="vlist__ch"><Icon name="voice" size={16} /> {v.lobby}</p>
          {room ? (
            <div>
              <p className="vlist__ch is-on"><Icon name={locked ? "lock" : "voice"} size={16} /> <span className="vlist__name">{name}</span> <span className="muted small">{FRIENDS.length + 1}{limit ? `/${LIMITS[limit]}` : ""}</span></p>
              <ul>
                {[me, ...FRIENDS].map((m) => <li key={m}><Avatar name={m === me ? "Giorgi" : m} size={22} /> {m}{m === owner && <span className="chip chip--tiny">{v.owner}</span>}</li>)}
              </ul>
            </div>
          ) : (
            <button type="button" className="btn btn--primary" onClick={() => setRoom(true)}><Icon name="voice" size={18} /> {v.create}</button>
          )}
        </section>
        <Channel name="voice-panel">
          {room ? (
            <BotMessage>
              {last && <Invoked who={me} cmd={last} />}
              <GxCard tone={locked ? "warn" : "accent"} title={<><Icon name="voice" size={18} /> {name}</>}>
                <Fields items={[[v.owner, owner], [v.limit, limit ? String(LIMITS[limit]) : v.noLimit], [locked ? v.locked : v.open, locked ? "🔒" : "🔓"]]} />
                {!mine && <p className="gxcard__result" role="status"><Icon name="check" size={16} /> {v.transferred(owner)}</p>}
              </GxCard>
              <DcButtons>
                <button type="button" className="dcbtn" aria-pressed={locked} disabled={!mine} onClick={() => { setLocked((l) => !l); setLockedOnce(true); setLast(locked ? "/voice unlock" : "/voice lock"); }}>
                  <Icon name="lock" size={16} /> {locked ? v.unlock : v.lock}
                </button>
                <button type="button" className="dcbtn dcbtn--primary" disabled={!mine} onClick={() => { setOwner(FRIENDS[to]!); setLast(`/voice transfer @${FRIENDS[to]}`); }}>
                  {v.transfer}: {FRIENDS[to]}
                </button>
              </DcButtons>
            </BotMessage>
          ) : <p className="dc__empty">{v.empty}</p>}
        </Channel>
      </div>
    </Scenario>
  );
}
