import { useState } from "react";
import { Icon } from "../components/Icon";
import { Choice, Frame, useReport, useTx } from "./kit";

type Preset = "spam" | "mentions" | "invites" | "profanity";
/** Harmless test messages. The profanity check uses a stand-in word, not a real one. */
const SAMPLES = [
  { id: "hi", ru: "Привет всем, кто в игру вечером?", en: "Hi all, who's playing tonight?", hits: [] as Preset[] },
  { id: "inv", ru: "Заходите к нам: discord.gg/example", en: "Join us: discord.gg/example", hits: ["invites"] as Preset[] },
  { id: "men", ru: "@a @b @c @d @e @f @g смотрите сюда", en: "@a @b @c @d @e @f @g look here", hits: ["mentions"] as Preset[] },
  { id: "bad", ru: "Ты [плохое слово из списка Discord]", en: "You [a word from Discord's list]", hits: ["profanity"] as Preset[] },
];

/**
 * How a test message meets a rule, which action applies and where the record appears. Rules are Discord's own
 * AutoMod (automod/index.ts): Discord enforces them even when the bot is offline.
 */
export function ProtectionScenario() {
  const { tx, lang } = useTx();
  const bus = useReport("protection", 3);
  const [preset, setPreset] = useState<Preset>("invites");
  const [mode, setMode] = useState<"block" | "log">("block");
  const [sample, setSample] = useState<string | null>(null);
  const names: Record<Preset, string> = { spam: tx("Подозрительный спам", "Suspected spam"), mentions: tx("Массовые упоминания (больше 6)", "Mention spam (over 6)"), invites: tx("Чужие инвайты", "Invite links"), profanity: tx("Мат и оскорбления", "Profanity & slurs") };
  const s = SAMPLES.find((x) => x.id === sample);
  const hit = s ? s.hits.includes(preset) : false;
  const timeout = mode === "block" && (preset === "mentions" || preset === "invites");

  return (
    <Frame step={s ? 3 : 1}
      steps={[tx("Правило", "Rule"), tx("Сообщение", "Message"), tx("Действие и запись", "Action and record")]}
      controls={
        <div className="ctl-stack">
          <Choice label={tx("Правило AutoMod", "AutoMod rule")} value={preset} onChange={(v) => { setPreset(v); setSample(null); bus.step(1); }} options={(Object.keys(names) as Preset[]).map((k) => ({ v: k, label: names[k] }))} />
          <Choice label={tx("Режим", "Mode")} value={mode} onChange={(v) => { setMode(v); setSample(null); }} options={[{ v: "block", label: tx("Блокировать", "Block") }, { v: "log", label: tx("Только журнал", "Log only") }]} />
          <Choice label={tx("Тестовое сообщение", "Test message")} value={sample ?? ""} onChange={(v) => { setSample(v); bus.step(3); }}
            options={SAMPLES.map((x) => ({ v: x.id, label: x[lang] }))} />
        </div>
      }>
      {!s ? <p className="dc__empty panel-empty">{tx("Выбери тестовое сообщение.", "Pick a test message.")}</p> : (
        <section className={`verdict ${hit ? "is-hit" : "is-pass"}`} aria-live="polite">
          <p className="verdict__msg"><Icon name="chat" size={16} /> «{s[lang]}»</p>
          {hit ? (
            <ul className="verdict__list">
              <li><strong>{tx("Правило", "Rule")}:</strong> {names[preset]}</li>
              <li><strong>{tx("Действие", "Action")}:</strong> {mode === "block" ? tx("сообщение не отправится", "the message is blocked") : tx("сообщение останется, но попадёт в журнал", "the message stays but is logged")}{timeout ? tx(" + тайм-аут, если он задан", " + a timeout, if one is set") : ""}</li>
              <li><strong>{tx("Запись", "Record")}:</strong> {tx("уведомление в канале оповещений AutoMod, например #mod-log", "an alert in the AutoMod alert channel, e.g. #mod-log")}</li>
            </ul>
          ) : <p>{tx("Под это правило сообщение не попадает — оно отправится как обычно.", "This message doesn't match the rule, so it is sent as usual.")}</p>}
        </section>
      )}
    </Frame>
  );
}
