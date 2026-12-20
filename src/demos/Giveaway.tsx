import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { BotMessage, Channel, DcButtons, Fields, GxCard, Invoked, PEOPLE, Select, Steps, fairPick } from "./ui";
import { Icon } from "../components/Icon";

export function GiveawayDemo() {
  const { t } = useLang();
  const g = t.demo.giveaway;
  const [prize, setPrize] = useState(0);
  const [cond, setCond] = useState(0);
  const [phase, setPhase] = useState<"draft" | "live" | "ended">("draft");
  const [joined, setJoined] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [claimed, setClaimed] = useState(false);
  const base = 11;
  const count = base + (joined ? 1 : 0);
  const step = phase === "draft" ? 0 : phase === "live" && !joined ? 1 : phase === "live" ? 2 : 3;

  const end = () => {
    const pool = [...PEOPLE, ...(joined ? [t.demo.you] : [])];
    setWinner(fairPick(pool));
    setPhase("ended");
  };

  return (
    <div className="scenario">
      <div className="scenario__side">
        <Steps items={[g.step1, g.step2, g.step3]} current={step} />
        <div className="ctl-stack">
          <Select label={g.prize} value={prize} options={g.prizes} onChange={setPrize} disabled={phase !== "draft"} />
          <Select label={g.condition} value={cond} options={g.conditions} onChange={setCond} disabled={phase !== "draft"} />
          {phase === "draft" && <button type="button" className="btn btn--primary" onClick={() => setPhase("live")}>{g.publish}</button>}
          {phase === "live" && <button type="button" className="btn" onClick={end}>{g.end}</button>}
        </div>
      </div>
      <Channel name="giveaways" live>
        {phase === "draft" ? (
          <p className="dc__empty">{g.step1}</p>
        ) : (
          <BotMessage>
            <Invoked who="Mariam" cmd={`/giveaway start prize:${g.prizes[prize]} winners:1 duration:1d`} />
            <GxCard tone={phase === "ended" ? "muted" : "accent"} title={<><Icon name="gift" size={18} /> {g.prizes[prize]}</>}
              foot={phase === "ended" ? g.ended : g.endsIn}>
              <Fields items={[[g.conditionLine, g.conditions[cond]], [g.winners, "1"], [g.hostedBy, "Mariam"]]} />
              <p className="gxcard__count"><strong>{g.participants(count)}</strong></p>
              {phase === "ended" && winner && (
                <p className="gxcard__result"><Icon name="check" size={16} /> {g.winner}: <strong>{winner}</strong></p>
              )}
            </GxCard>
            <DcButtons>
              {phase === "live" && (
                joined
                  ? <><span className="dcbtn dcbtn--on" role="status">✓ {g.joined}</span><button type="button" className="dcbtn" onClick={() => setJoined(false)}>{g.leave}</button></>
                  : <button type="button" className="dcbtn dcbtn--primary" onClick={() => setJoined(true)}>🎉 {g.join}</button>
              )}
              {phase === "ended" && winner === t.demo.you && (
                <button type="button" className={`dcbtn ${claimed ? "dcbtn--on" : "dcbtn--ok"}`} disabled={claimed} onClick={() => setClaimed(true)}>
                  {claimed ? g.claimed : g.claim}
                </button>
              )}
            </DcButtons>
            {phase === "ended" && winner === t.demo.you && <p className="small muted">{g.winnerYou} {g.claimNote}</p>}
          </BotMessage>
        )}
      </Channel>
    </div>
  );
}
