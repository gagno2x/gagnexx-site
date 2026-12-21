import { useState } from "react";
import { BotMessage, Channel, Frame, GxCard, Invoked, fairPick, useReport, useTx } from "./kit";

/** A few of the bot's 21 /react emotions and action captions; GIFs are drawn locally so the demo needs no network. */
const EMOTIONS = [
  { id: "happy", e: "(＾▽＾)", ru: "радуется", en: "is happy" },
  { id: "blush", e: "(⁄ ⁄•⁄ω⁄•⁄ ⁄)", ru: "смущается", en: "is blushing" },
  { id: "cry", e: "(╥﹏╥)", ru: "плачет", en: "is crying" },
  { id: "smug", e: "(￣▽￣)", ru: "ухмыляется", en: "is smug" },
  { id: "sleepy", e: "(－_－) zzZ", ru: "засыпает", en: "is sleepy" },
];
type Kind = "react" | "roll" | "gif";

/** Three different actions with different results: a reaction, dice and a GIF action. Each shows at once and repeats. */
export function FunScenario() {
  const { tx, lang } = useTx();
  const bus = useReport("fun", 3);
  const [kind, setKind] = useState<Kind>("react");
  const [res, setRes] = useState<{ kind: Kind; n: number; data: number[] } | null>(null);
  const [done, setDone] = useState<Kind[]>([]);
  const [hugs, setHugs] = useState(0);

  const run = (k: Kind) => {
    setKind(k);
    let data: number[] = [];
    if (k === "react") data = [EMOTIONS.indexOf(fairPick(EMOTIONS))];
    if (k === "roll") data = Array.from({ length: 2 }, () => 1 + (crypto.getRandomValues(new Uint32Array(1))[0]! % 6));
    if (k === "gif") { setHugs((h) => h + 1); bus.light("fun-cards"); }
    setRes((r) => ({ kind: k, n: (r?.n ?? 0) + 1, data }));
    const d = done.includes(k) ? done : [...done, k];
    setDone(d); bus.step(d.length);
  };
  const tabs: { k: Kind; label: string; cmd: string }[] = [
    { k: "react", label: tx("Реакция", "Reaction"), cmd: "/react" },
    { k: "roll", label: tx("Кубик", "Dice"), cmd: "/fun roll count:2" },
    { k: "gif", label: "GIF", cmd: tx("/hug @Участник", "/hug @Member") },
  ];
  const r = res;

  return (
    <Frame step={done.length}
      steps={[tx("Реакция", "Reaction"), tx("Кубик", "Dice"), tx("GIF-действие", "GIF action")]}
      controls={
        <div className="row-actions" role="group" aria-label={tx("Действия", "Actions")}>
          {tabs.map((t) => (
            <button key={t.k} type="button" className={`btn ${kind === t.k && r ? "btn--primary" : ""}`} onClick={() => run(t.k)}>
              {r?.kind === t.k ? tx("Ещё раз", "Again") + ": " : ""}{t.label}
            </button>
          ))}
        </div>
      }>
      <Channel name="general">
        {!r ? <p className="dc__empty">{tx("Нажми на действие — результат появится сразу.", "Press an action and the result appears at once.")}</p> : (
          <BotMessage key={r.n}>
            <Invoked who={tx("Вы", "You")} cmd={tabs.find((t) => t.k === r.kind)!.cmd} />
            {r.kind === "react" && (() => { const e = EMOTIONS[r.data[0]!]!; return (
              <GxCard title={<>{tx("Вы", "You")} {e[lang]} <span className="kao">{e.e}</span></>}>
                <div className="gif gif--react" role="img" aria-label={e[lang]}><span className="gif__face">{e.e}</span></div>
              </GxCard>); })()}
            {r.kind === "roll" && (
              <GxCard title={tx(`Выпало: ${r.data.join(" + ")} = ${r.data.reduce((a, b) => a + b, 0)}`, `Rolled: ${r.data.join(" + ")} = ${r.data.reduce((a, b) => a + b, 0)}`)}>
                <div className="dice" aria-hidden="true">{r.data.map((d, i) => <span key={i} className="die" data-v={d}>{Array.from({ length: d }, (_, j) => <i key={j} />)}</span>)}</div>
              </GxCard>
            )}
            {r.kind === "gif" && (
              <GxCard title={<>{tx("Вы обняли Участника", "You hugged a member")} <span className="kao">(っ˘ω˘ς)</span></>}
                foot={tx(`Тёплых моментов в карточке: ${hugs}`, `Warm moments on the card: ${hugs}`)}>
                <div className="gif" role="img" aria-label={tx("Анимация объятия", "Hug animation")}>
                  <svg className="fig fig--hug" viewBox="0 0 120 64" aria-hidden="true"><circle className="fig__a" cx="38" cy="34" r="13" /><circle className="fig__b" cx="82" cy="34" r="13" /><path className="fig__link" d="M53 34h14" /></svg>
                </div>
              </GxCard>
            )}
          </BotMessage>
        )}
      </Channel>
    </Frame>
  );
}
