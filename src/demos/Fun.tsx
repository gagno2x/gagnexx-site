import { useEffect, useId, useState } from "react";
import { useLang } from "../i18n/useLang";
import { BotMessage, Channel, DcButtons, GxCard, Invoked, Scenario, Select, fairPick } from "./ui";

/** Confirmed GAGNEXX/Gagnidze action commands; captions are demo text in the bot's style. */
const ACTIONS: { cmd: string; face: string; ru: [string, string]; en: [string, string] }[] = [
  { cmd: "hug", face: "(っ˘ω˘ς)", ru: ["Вы обняли {w}", "{w} обнимает вас в ответ"], en: ["You hugged {w}", "{w} hugged you back"] },
  { cmd: "pat", face: "(´｡• ᵕ •｡`)", ru: ["Вы погладили {w} по голове", "{w} гладит вас в ответ"], en: ["You patted {w}", "{w} patted you back"] },
  { cmd: "highfive", face: "( •̀ᴗ•́ )و", ru: ["Вы дали пять {w}", "{w} даёт вам пять в ответ"], en: ["You high-fived {w}", "{w} high-fived you back"] },
  { cmd: "poke", face: "(・ω・)σ", ru: ["Вы ткнули {w}", "{w} тыкает вас в ответ"], en: ["You poked {w}", "{w} poked you back"] },
  { cmd: "wave", face: "(＾▽＾)ﾉ", ru: ["Вы помахали {w}", "{w} машет вам в ответ"], en: ["You waved at {w}", "{w} waved back at you"] },
  { cmd: "bonk", face: "(｀へ´)ﾉ", ru: ["Вы бонкнули {w}", "{w} бонкает вас в ответ"], en: ["You bonked {w}", "{w} bonked you back"] },
  { cmd: "handshake", face: "(・∀・)ノ", ru: ["Вы пожали руку {w}", "{w} пожимает вам руку"], en: ["You shook hands with {w}", "{w} shook your hand"] },
  { cmd: "cuddle", face: "(◡‿◡✿)", ru: ["Вы прижались к {w}", "{w} прижимается к вам в ответ"], en: ["You cuddled {w}", "{w} cuddled you back"] },
];
const TARGETS = ["Nika", "Luka", "Mariam", "Ana"];
const fill = (s: string, w: string) => s.replace("{w}", w);

function Figure({ kind, mirror = false }: { kind: string; mirror?: boolean }) {
  return (
    <svg className={`fig fig--${kind} ${mirror ? "fig--mirror" : ""}`} viewBox="0 0 120 64" aria-hidden="true">
      <circle className="fig__a" cx="38" cy="34" r="13" />
      <circle className="fig__b" cx="82" cy="34" r="13" />
      <path className="fig__link" d="M53 34h14" />
    </svg>
  );
}

/** Pick an action and a member → card → return the favour, counter goes up. */
export function FunActionsDemo({ compact = false }: { compact?: boolean }) {
  const { t, lang } = useLang();
  const f = t.demo.actions;
  const [action, setAction] = useState(0);
  const [target, setTarget] = useState(0);
  const [sent, setSent] = useState<{ a: number; to: string } | null>(compact ? null : null);
  const [replied, setReplied] = useState(false);
  const [count, setCount] = useState<Record<string, number>>({});
  const key = sent ? `${sent.a}:${sent.to}` : "";

  const send = (a = action, to = TARGETS[target]!) => {
    const k = `${a}:${to}`;
    setCount((c) => ({ ...c, [k]: (c[k] ?? 0) + 1 }));
    setSent({ a, to }); setReplied(false);
  };
  const reply = () => { setCount((c) => ({ ...c, [key]: (c[key] ?? 0) + 1 })); setReplied(true); };
  const a = sent ? ACTIONS[sent.a]! : null;
  const n = count[key] ?? 0;

  const channel = (
    <Channel name="general">
      {!sent || !a ? (
        compact
          ? <DcButtons><button type="button" className="dcbtn dcbtn--primary" onClick={() => send(0, "Nika")}><code>/hug @Nika</code></button></DcButtons>
          : <p className="dc__empty">{f.send}: <code>/{ACTIONS[action]!.cmd} @{TARGETS[target]}</code></p>
      ) : (
        <>
          <BotMessage>
            <Invoked who={t.demo.you} cmd={`/${a.cmd} @${sent.to}`} />
            <GxCard title={<>{fill(a[lang][0], sent.to)} <span className="kao">{a.face}</span></>} foot={f.counter(replied ? n - 1 : n)}>
              <div className="gif" role="img" aria-label={fill(a[lang][0], sent.to)}><Figure kind={a.cmd} /></div>
            </GxCard>
            <DcButtons>
              <button type="button" className={`dcbtn ${replied ? "dcbtn--done" : "dcbtn--primary"}`} disabled={replied} onClick={reply}>{replied ? `✓ ${f.replied}` : `↩ ${f.reply}`}</button>
            </DcButtons>
          </BotMessage>
          {replied && (
            <BotMessage time="12:05">
              <Invoked who={sent.to} cmd={`/${a.cmd} @${t.demo.you}`} />
              <GxCard tone="ok" title={<>{fill(a[lang][1], sent.to)} <span className="kao">{a.face}</span></>} foot={<strong>{f.counter(n)}</strong>}>
                <div className="gif" role="img" aria-label={fill(a[lang][1], sent.to)}><Figure kind={a.cmd} mirror /></div>
              </GxCard>
            </BotMessage>
          )}
        </>
      )}
    </Channel>
  );
  if (compact) return channel;
  return (
    <Scenario steps={f.steps} current={!sent ? 0 : replied ? 3 : 1} controls={
      <div className="ctl-stack">
        <Select id="fa-action" label={f.action} value={action} options={ACTIONS.map((x) => `/${x.cmd}`)} onChange={setAction} />
        <Select id="fa-target" label={f.target} value={target} options={TARGETS} onChange={setTarget} />
        <button type="button" className="btn btn--primary" onClick={() => send()}>{f.send}</button>
      </div>
    }>{channel}</Scenario>
  );
}

type Game = "coin" | "roll" | "ball";

/** Coin, dice and 8-ball: each has its own result and can be played again. */
export function FunGamesDemo() {
  const { t } = useLang();
  const g = t.demo.games;
  const id = useId();
  const [game, setGame] = useState<Game>("coin");
  const [coin, setCoin] = useState<{ side: "heads" | "tails"; n: number } | null>(null);
  const [roll, setRoll] = useState<{ v: number; n: number } | null>(null);
  const [q, setQ] = useState(g.questionDefault);
  const [ball, setBall] = useState<{ t: string; k: string; n: number } | null>(null);
  const [shaking, setShaking] = useState(false);

  useEffect(() => {
    if (!shaking) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const x = setTimeout(() => { const a = fairPick(g.answers); setBall((b) => ({ t: a.t, k: a.k, n: (b?.n ?? 0) + 1 })); setShaking(false); }, reduce ? 0 : 700);
    return () => clearTimeout(x);
  }, [shaking, g.answers]);

  const games: { id: Game; label: string }[] = [{ id: "coin", label: g.coin }, { id: "roll", label: g.roll }, { id: "ball", label: g.ball }];
  const played = (game === "coin" && coin) || (game === "roll" && roll) || (game === "ball" && ball);

  return (
    <Scenario steps={[g.coin, g.roll, g.ball]} current={["coin", "roll", "ball"].indexOf(game)} controls={
      <div className="ctl-stack">
        <div className="seg seg--full" role="radiogroup" aria-label={t.demo.names["fun-games"]}>
          {games.map((x) => <button key={x.id} type="button" role="radio" aria-checked={game === x.id} onClick={() => setGame(x.id)}>{x.label}</button>)}
        </div>
        {game === "ball" && (
          <div className="field">
            <label htmlFor={`${id}-q`}>{g.question}</label>
            <input id={`${id}-q`} className="input" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} />
          </div>
        )}
        {game === "ball" && <p className="hint">{g.sample}</p>}
      </div>
    }>
      <Channel name="games">
        <BotMessage>
          {game === "coin" && (
            <>
              <Invoked who={t.demo.you} cmd="/fun coin" />
              <GxCard tone="accent" title={<>🪙 {g.coin}</>} foot={coin ? g.tries(coin.n) : undefined}>
                <p className="big-result" aria-live="polite">{coin ? (coin.side === "heads" ? g.heads : g.tails) : "—"}</p>
              </GxCard>
              <DcButtons><button type="button" className="dcbtn dcbtn--primary" onClick={() => setCoin((c) => ({ side: fairPick(["heads", "tails"] as const), n: (c?.n ?? 0) + 1 }))}>{coin ? g.again : g.flip}</button></DcButtons>
            </>
          )}
          {game === "roll" && (
            <>
              <Invoked who={t.demo.you} cmd="/fun roll" />
              <GxCard tone="accent" title={<>🎲 {g.roll}</>} foot={roll ? g.tries(roll.n) : undefined}>
                <p className="big-result" aria-live="polite">{roll ? <span className="die">{roll.v}</span> : "—"}</p>
              </GxCard>
              <DcButtons><button type="button" className="dcbtn dcbtn--primary" onClick={() => setRoll((r) => ({ v: fairPick([1, 2, 3, 4, 5, 6]), n: (r?.n ?? 0) + 1 }))}>{roll ? g.again : g.throw}</button></DcButtons>
            </>
          )}
          {game === "ball" && (
            <>
              <Invoked who={t.demo.you} cmd={`/fun 8ball ${q}`} />
              <GxCard tone={shaking || !ball ? "muted" : ball.k === "yes" ? "ok" : ball.k === "maybe" ? "warn" : "err"} title={<>🎱 {q || "…"}</>} foot={ball ? g.tries(ball.n) : undefined}>
                <p className={`big-result ${shaking ? "is-shaking" : ""}`} aria-live="polite">{shaking ? g.shaking : ball ? ball.t : "—"}</p>
              </GxCard>
              <DcButtons><button type="button" className="dcbtn dcbtn--primary" disabled={shaking || !q.trim()} onClick={() => setShaking(true)}>{ball ? g.again : g.ask}</button></DcButtons>
            </>
          )}
          {!played && <span className="sr-only">{g.result}</span>}
        </BotMessage>
      </Channel>
    </Scenario>
  );
}

const REACTS = ["dance", "laugh", "cry", "facepalm", "smug", "wink"] as const;

/** Several /react examples. These are drawn illustrations, labelled as a visual example. */
export function FunGifsDemo() {
  const { t } = useLang();
  const g = t.demo.gifs;
  const [pick, setPick] = useState<(typeof REACTS)[number] | null>(null);
  return (
    <Scenario steps={[g.pick, g.send]} current={pick ? 2 : 0} controls={
      <div className="ctl-stack">
        <fieldset className="field-group">
          <legend className="label">{g.pick}</legend>
          <div className="pick-list" role="radiogroup" aria-label={g.pick}>
            {REACTS.map((r) => <button key={r} type="button" role="radio" aria-checked={pick === r} className="pick" onClick={() => setPick(r)}>{g.reacts[r]}</button>)}
          </div>
        </fieldset>
        <p className="hint">{g.note}</p>
      </div>
    }>
      <Channel name="general">
        {!pick ? <p className="dc__empty">{g.pick}: <code>/react</code></p> : (
          <BotMessage>
            <Invoked who={t.demo.you} cmd={`/react ${pick}`} />
            <GxCard title={g.caption(t.demo.you, g.reacts[pick])} foot={g.note}>
              <div className="gif gif--react" role="img" aria-label={g.reacts[pick]}>
                <svg className={`react react--${pick}`} viewBox="0 0 120 80" aria-hidden="true">
                  <circle className="react__head" cx="60" cy="40" r="24" />
                  <circle className="react__eye" cx="51" cy="36" r="3" />
                  <circle className="react__eye react__eye--r" cx="69" cy="36" r="3" />
                  <path className="react__mouth" d="M50 50q10 8 20 0" />
                  <path className="react__hand" d="M86 58l12-10" />
                </svg>
              </div>
            </GxCard>
          </BotMessage>
        )}
      </Channel>
    </Scenario>
  );
}
