import { useState } from "react";
import { BotMessage, Channel, Ephemeral, Frame, GxCard, TextField, useReport, useTx } from "./kit";

/** Same rule as the bot: user/role tags, @everyone and @here are refused in the text and in "To whom". */
const MENTION = /<@[!&]?\d{15,25}>|@everyone|@here|@\S/i;

/** Write → local preview → sent for review → published. "To whom" is plain text. */
export function ConfessionsScenario() {
  const { tx } = useTx();
  const bus = useReport("confessions", 4);
  const [text, setText] = useState("");
  const [to, setTo] = useState("");
  const [anon, setAnon] = useState(true);
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);
  const [revealed, setRevealed] = useState(false);
  const bad = MENTION.test(text) || MENTION.test(to);
  const ready = text.trim().length >= 3 && !bad;
  const step = stage === 0 ? (text ? 1 : 0) : stage + 1;
  const go = (s: 0 | 1 | 2 | 3) => { setStage(s); bus.step(s + 1); };

  return (
    <Frame step={Math.min(step, 4)}
      steps={[tx("Текст", "Text"), tx("Предпросмотр", "Preview"), tx("На проверке", "In review"), tx("Опубликовано", "Published")]}
      note={tx("Это локальный предпросмотр: ничего никуда не отправляется.", "This is a local preview: nothing is sent anywhere.")}
      controls={
        <div className="ctl-stack">
          <TextField id="cf-text" label={tx("Сообщение", "Message")} value={text} onChange={(v) => { setText(v); if (stage > 0) setStage(0); }} max={300}
            placeholder={tx("Спасибо за вчерашнюю игру!", "Thanks for last night's game!")} error={MENTION.test(text) ? tx("Убери упоминания и попробуй снова.", "Remove the mentions and try again.") : null} />
          <TextField id="cf-to" label={tx("Кому (необязательно)", "To whom (optional)")} value={to} onChange={(v) => { setTo(v); if (stage > 0) setStage(0); }} max={80}
            hint={tx("Обычным текстом, без @тегов", "Plain text, no @tags")} placeholder={tx("тому, кто сидел у окна", "whoever sat by the window")}
            error={MENTION.test(to) ? tx("Убери упоминания и попробуй снова.", "Remove the mentions and try again.") : null} />
          <label className="check"><input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} disabled={stage > 0} /> {tx("Анонимно", "Anonymously")}</label>
          <div className="row-actions">
            {stage === 0 && <button type="button" className="btn btn--primary" disabled={!ready} onClick={() => go(1)}>{tx("Показать предпросмотр", "Show preview")}</button>}
            {stage === 1 && <button type="button" className="btn btn--primary" onClick={() => go(2)}>{tx("Отправить", "Send")}</button>}
            {stage === 2 && <button type="button" className="btn btn--primary" onClick={() => go(3)}>{tx("Модератор: опубликовать", "Moderator: publish")}</button>}
            {stage === 3 && !revealed && anon && <button type="button" className="btn" onClick={() => { setRevealed(true); bus.light("confessions-moderation"); }}>{tx("Модератор: раскрыть автора", "Moderator: reveal author")}</button>}
          </div>
        </div>
      }>
      <Channel name={stage === 3 ? "anon" : "write-anon"}>
        {stage === 0 && <p className="dc__empty">{tx("Напиши текст — появится предпросмотр поста.", "Write some text to see a preview of the post.")}</p>}
        {stage >= 1 && (
          <BotMessage>
            <GxCard title={anon ? tx("🎭 Анонимное сообщение #12", "🎭 Anonymous message #12") : tx("💌 Сообщение #12 · от Вас", "💌 Message #12 · from You")}>
              {to.trim() && <p className="small muted">💌 {tx("Кому", "To")}: <strong>{to.trim()}</strong></p>}
              <p>{text}</p>
            </GxCard>
            {stage === 1 && <Ephemeral>{tx("Так пост будет выглядеть. Проверь и отправь.", "This is how the post will look. Check it and send.")}</Ephemeral>}
            {stage === 2 && <Ephemeral tone="ok">{tx("Сообщение #12 отправлено на проверку. Оно появится после одобрения модератора.", "Message #12 was sent for review. It appears once a moderator approves it.")}</Ephemeral>}
            {stage === 3 && <p className="small ok-text">{tx("Опубликовано в #anon.", "Published in #anon.")}</p>}
            {revealed && <p className="logline">📝 {tx("Журнал: модератор раскрыл автора сообщения #12 (нарушение правил).", "Log: a moderator revealed the author of message #12 (rule break).")}</p>}
          </BotMessage>
        )}
      </Channel>
    </Frame>
  );
}
