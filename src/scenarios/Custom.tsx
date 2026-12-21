import { useState } from "react";
import { BotMessage, Channel, Frame, GxCard, Invoked, TextField, useReport, useTx } from "./kit";

const NAME = /^[\p{Ll}\p{Lo}\p{N}_-]{1,32}$/u;
const MENTION = /<@[!&]?\d{15,25}>|@everyone|@here/i;
const normalize = (raw: string) => raw.trim().toLowerCase().replace(/\s+/g, "-");

/** Name, text and an optional image → Check → an example reply for /c name, with placeholders filled in. */
export function CustomScenario() {
  const { tx } = useTx();
  const bus = useReport("custom", 2);
  const [name, setName] = useState(tx("привет", "hello"));
  const [text, setText] = useState(tx("Привет, {user}! Добро пожаловать на {server}.", "Hi, {user}! Welcome to {server}."));
  const [img, setImg] = useState(false);
  const [checked, setChecked] = useState<null | { name: string; text: string; img: boolean }>(null);
  const n = normalize(name);
  const nameErr = name && !NAME.test(n) ? tx("Только буквы, цифры, «-» и «_», до 32 символов.", "Letters, digits, - and _ only, up to 32 characters.") : null;
  const textErr = MENTION.test(text) ? tx("Убери упоминания и попробуй снова.", "Remove the mentions and try again.") : null;
  const ok = !!name && !nameErr && !!text.trim() && !textErr;
  const fill = (s: string) => s.replaceAll("{user}", tx("@Вы", "@You")).replaceAll("{server}", "Gagnex").replaceAll("{members}", tx("128 (демо)", "128 (demo)")).replaceAll("{channel}", "#general");

  return (
    <Frame step={checked ? 2 : 1}
      steps={[tx("Название и текст", "Name and text"), tx("Проверка", "Check")]}
      note={tx("Можно {user}, {server}, {members}, {channel}. Ответ никого не пингует.", "Use {user}, {server}, {members}, {channel}. The reply pings no one.")}
      controls={
        <div className="ctl-stack">
          <TextField id="cu-name" label={tx("Название", "Name")} value={name} onChange={(v) => { setName(v); setChecked(null); }} max={32} error={nameErr} />
          <TextField id="cu-text" label={tx("Ответ", "Reply")} value={text} onChange={(v) => { setText(v); setChecked(null); }} max={200} error={textErr} />
          <label className="check"><input type="checkbox" checked={img} onChange={(e) => { setImg(e.target.checked); setChecked(null); }} /> {tx("Добавить картинку", "Add an image")}</label>
          <button type="button" className="btn btn--primary" disabled={!ok} onClick={() => { setChecked({ name: n, text, img }); bus.step(2); }}>{tx("Проверить", "Check")}</button>
        </div>
      }>
      <Channel name="general">
        {!checked ? <p className="dc__empty">{tx("Нажми «Проверить» — появится ответ на /c.", "Press Check to see the /c reply.")}</p> : (
          <BotMessage>
            <Invoked who={tx("Вы", "You")} cmd={`/c name:${checked.name}`} />
            <GxCard title={fill(checked.text)}>{checked.img && <div className="gif gif--img" role="img" aria-label={tx("Картинка команды", "Command image")} />}</GxCard>
          </BotMessage>
        )}
      </Channel>
    </Frame>
  );
}
