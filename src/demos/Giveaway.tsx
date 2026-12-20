import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { BotMessage, Channel, DcButtons, Fields, GxCard, Invoked, PEOPLE, Scenario, Select, fairPick } from "./ui";

/** publish → enter → end → winner. Every button sits on the card it changes. */
export function GiveawayDemo({ compact = false }: { compact?: boolean }) {
  const { t } = useLang();
  const g = t.demo.giveaway;
  const [prize, setPrize] = useState(0);
  const [cond, setCond] = useState(0);
  // The test member decides whether the entry rule lets them in: 0 has the role and an old account, 1 has neither.
  const [tester, setTester] = useState(0);
  const [denied, setDenied] = useState(false);
  const allowed = cond === 0 || tester === 0;
  const tryJoin = () => { if (allowed) { setJoined(true); setDenied(false); } else setDenied(true); };
  const [phase, setPhase] = useState<"draft" | "live" | "ended">(compact ? "live" : "draft");
  const [joined, setJoined] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [claimed, setClaimed] = useState(false);
  const count = 11 + (joined ? 1 : 0);
  const step = phase === "draft" ? 0 : phase === "live" ? (joined ? 2 : 1) : 4;

  const end = () => {
    setWinner(fairPick([...PEOPLE, ...(joined ? [t.demo.you] : [])]));
    setPhase("ended");
  };

  const card = (
    <Channel name="giveaways">
      {phase === "draft" ? (
        <BotMessage>
          <GxCard tone="muted" title={<><Icon name="gift" size={18} /> {g.prizes[prize]}</>}>
            <Fields items={[[g.rule, g.conditions[cond]], [g.winners, "1"]]} />
            <p className="muted small">{g.draft}</p>
          </GxCard>
          <DcButtons><button type="button" className="dcbtn dcbtn--primary" onClick={() => setPhase("live")}>{g.publish}</button></DcButtons>
        </BotMessage>
      ) : (
        <BotMessage>
          <Invoked who="Mariam" cmd={`/giveaway start prize:${g.prizes[prize]} winners:1 duration:1d`} />
          <GxCard tone={phase === "ended" ? "ok" : "accent"} title={<><Icon name="gift" size={18} /> {g.prizes[prize]}</>} foot={phase === "ended" ? g.ended : g.endsIn}>
            <Fields items={[[g.rule, g.conditions[cond]], [g.winners, "1"], [g.host, "Mariam"]]} />
            <p className="gxcard__count"><strong>{g.entries(count)}</strong>{joined && phase === "live" && <span className="pill pill--ok"><Icon name="check" size={14} /> {g.joined}</span>}</p>
            {phase === "ended" && winner && (
              <p className="gxcard__result" role="status"><Icon name="check" size={16} /> {g.winner}: <strong>{winner}</strong>{winner === t.demo.you && <> — {g.winnerYou}</>}</p>
            )}
          </GxCard>
          <DcButtons>
            {phase === "live" && (joined
              ? <button type="button" className="dcbtn" onClick={() => setJoined(false)}>{g.leave}</button>
              : <button type="button" className="dcbtn dcbtn--primary" onClick={tryJoin}>🎉 {g.join}</button>)}
            {phase === "live" && (!compact || joined) && <button type="button" className="dcbtn" onClick={end}>{g.end}</button>}
            {phase === "ended" && winner === t.demo.you && (
              <button type="button" className={`dcbtn ${claimed ? "dcbtn--done" : "dcbtn--ok"}`} disabled={claimed} onClick={() => setClaimed(true)}>{claimed ? `✓ ${g.claimed}` : g.claim}</button>
            )}
          </DcButtons>
          {denied && phase === "live" && (
            <p className="ephemeral" role="status"><span className="ephemeral__tag">{g.only}</span> {g.denied[cond]}</p>
          )}
        </BotMessage>
      )}
    </Channel>
  );

  if (compact) return card;
  return (
    <Scenario steps={g.steps} current={step} controls={
      <div className="ctl-stack">
        <Select id="gw-prize" label={g.prize} value={prize} options={g.prizes} onChange={setPrize} disabled={phase !== "draft"} />
        <Select id="gw-cond" label={g.condition} value={cond} options={g.conditions} onChange={setCond} disabled={phase !== "draft"} />
        <Select id="gw-tester" label={g.tester} value={tester} options={g.testers} onChange={(v) => { setTester(v); setDenied(false); if (joined && v === 1 && cond !== 0) setJoined(false); }} disabled={phase === "ended"} />
      </div>
    }>{card}</Scenario>
  );
}
