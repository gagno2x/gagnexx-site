import { useEffect, useState } from "react";
import { Icon } from "../components/Icon";
import { BotMessage, Channel, Choice, Frame, GxCard, Invoked, TextField, useCountdown, useReport, useTx } from "./kit";

/** /remind me: waiting → the reminder arrives in the same channel with a mention. The demo clock is 60× faster. */
export function UtilityScenario() {
  const { tx } = useTx();
  const bus = useReport("utility", 3);
  const [delay, setDelay] = useState(5);
  const [text, setText] = useState(tx("Проверить турнирную сетку", "Check the tournament bracket"));
  const [state, setState] = useState<"idle" | "wait" | "done">("idle");
  const cd = useCountdown(60);
  useEffect(() => { if (state === "wait" && !cd.running) { setState("done"); bus.step(3); } }, [state, cd.running, bus]);
  const fmt = (s: number) => (s >= 60 ? tx(`${Math.ceil(s / 60)} мин`, `${Math.ceil(s / 60)} min`) : tx(`${s} с`, `${s}s`));

  return (
    <Frame step={state === "idle" ? 0 : state === "wait" ? 1 : 3}
      steps={[tx("Поставить", "Set"), tx("Ожидание", "Waiting"), tx("Уведомление", "Reminder")]}
      note={tx("В демо время идёт в 60 раз быстрее.", "The demo clock runs 60× faster.")}
      controls={
        <div className="ctl-stack">
          <Choice label={tx("Через", "In")} value={delay} disabled={state === "wait"} onChange={setDelay} options={[{ v: 5, label: "5m" }, { v: 10, label: "10m" }, { v: 30, label: "30m" }]} />
          <TextField id="ut-text" label={tx("О чём напомнить", "What to remind about")} value={text} onChange={setText} max={120} />
          <button type="button" className="btn btn--primary" disabled={state === "wait" || !text.trim()} onClick={() => { cd.start(delay * 60); setState("wait"); bus.step(1); }}>
            <Icon name="bell" size={16} /> {tx("Напомнить", "Remind me")}
          </button>
        </div>
      }>
      <Channel name="general">
        {state === "idle" && <p className="dc__empty">{tx("Напоминание появится здесь.", "The reminder shows up here.")}</p>}
        {state !== "idle" && (
          <BotMessage>
            <Invoked who={tx("Вы", "You")} cmd={`/remind me in:${delay}m text:${text}`} />
            {state === "wait"
              ? <GxCard tone="muted" title={<><Icon name="clock" size={18} /> {tx("Напомню через", "Reminding in")} {fmt(cd.left)}</>} />
              : <GxCard tone="warn" title={<><Icon name="bell" size={18} /> {tx("Напоминание", "Reminder")}</>} foot={tx(`поставлено ${delay} мин назад`, `set ${delay} min ago`)}>
                  <p><span className="mention">{tx("@Вы", "@You")}</span> {text}</p>
                </GxCard>}
          </BotMessage>
        )}
      </Channel>
    </Frame>
  );
}
