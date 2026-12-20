import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { BotMessage, Channel, DcButtons, GxCard, Invoked, Select, Steps } from "./ui";

/** Real GAGNEXX action commands; captions and kaomoji are demo text in the bot's style. */
const ACTIONS = [
  { cmd: "hug", ru: ["обнимает", "крепко обнимает"], en: ["hugs", "gives a big hug to"], face: "(っ˘ω˘ς)" },
  { cmd: "pat", ru: ["гладит по голове", "ласково гладит"], en: ["pats", "gently pats"], face: "(´｡• ᵕ •｡`)" },
  { cmd: "highfive", ru: ["даёт пять", "звонко даёт пять"], en: ["high-fives", "gives a loud high five to"], face: "( •̀ᴗ•́ )و" },
  { cmd: "poke", ru: ["тыкает", "осторожно тыкает"], en: ["pokes", "carefully pokes"], face: "(・ω・)σ" },
  { cmd: "wave", ru: ["машет", "радостно машет"], en: ["waves at", "happily waves at"], face: "(＾▽＾)ﾉ" },
  { cmd: "cuddle", ru: ["прижимается к", "уютно прижимается к"], en: ["cuddles", "snuggles up to"], face: "(◡‿◡✿)" },
];
const TARGETS = ["Nika", "Luka", "Mariam", "Ana"];

/** Each action gets its own small motion figure instead of a GIF in the demo. */
function Figure({ cmd }: { cmd: string }) {
  return (
    <svg className={`fig fig--${cmd}`} viewBox="0 0 120 64" aria-hidden="true">
      <circle className="fig__a" cx="38" cy="32" r="14" />
      <circle className="fig__b" cx="82" cy="32" r="14" />
      <path className="fig__link" d="M52 32h16" />
    </svg>
  );
}

export function FunDemo() {
  const { t, lang } = useLang();
  const f = t.demo.fun;
  const me = t.demo.you;
  const [action, setAction] = useState(0);
  const [target, setTarget] = useState(0);
  const [sent, setSent] = useState<{ a: number; to: string; n: number } | null>(null);
  const [replied, setReplied] = useState(false);
  const [count, setCount] = useState<Record<string, number>>({});

  const send = () => {
    const key = `${action}:${TARGETS[target]}`;
    const n = (count[key] ?? 0) + 1;
    setCount({ ...count, [key]: n });
    setSent({ a: action, to: TARGETS[target]!, n });
    setReplied(false);
  };
  const reply = () => {
    if (!sent) return;
    const key = `${sent.a}:${sent.to}`;
    const n = (count[key] ?? 0) + 1;
    setCount({ ...count, [key]: n });
    setReplied(true);
  };

  const a = sent ? ACTIONS[sent.a]! : null;
  const verb = (i: number) => (lang === "ru" ? a!.ru : a!.en)[i]!;

  return (
    <div className="scenario">
      <div className="scenario__side">
        <Steps items={[f.step1, f.step2]} current={!sent ? 0 : replied ? 2 : 1} />
        <div className="ctl-stack">
          <Select label={f.action} value={action} options={ACTIONS.map((x) => `/${x.cmd}`)} onChange={setAction} />
          <Select label={f.target} value={target} options={TARGETS} onChange={setTarget} />
          <button type="button" className="btn btn--primary" onClick={send}>{f.send}</button>
        </div>
      </div>
      <Channel name="general" live>
        {!sent || !a ? <p className="dc__empty">{f.step1}</p> : (
          <>
            <BotMessage>
              <Invoked who={me} cmd={`/${a.cmd} @${sent.to}`} />
              <GxCard title={<>{me} {verb(0)} {sent.to} <span className="kao">{a.face}</span></>} foot={<span title={f.countLabel(sent.n)}>{f.count(sent.n)}</span>}>
                <div className="gif" role="img" aria-label={f.gifAlt}><Figure cmd={a.cmd} /></div>
              </GxCard>
              <DcButtons>
                <button type="button" className={`dcbtn ${replied ? "dcbtn--on" : "dcbtn--primary"}`} disabled={replied} onClick={reply}>
                  {replied ? f.replied : `↩ ${f.reply}`}
                </button>
              </DcButtons>
            </BotMessage>
            {replied && (
              <BotMessage time="12:05">
                <Invoked who={sent.to} cmd={`/${a.cmd} @${me}`} />
                <GxCard title={<>{sent.to} {verb(1)} {me} <span className="kao">{a.face}</span></>} foot={f.count(count[`${sent.a}:${sent.to}`] ?? 1)}>
                  <div className="gif gif--mirror" role="img" aria-label={f.gifAlt}><Figure cmd={a.cmd} /></div>
                </GxCard>
              </BotMessage>
            )}
          </>
        )}
      </Channel>
    </div>
  );
}
