import { useState } from "react";
import { Icon } from "../components/Icon";
import { BotMessage, Channel, Choice, Frame, GxCard, TextField, useReport, useTx } from "./kit";

type Ping = "none" | "role" | "everyone";

/** Short text → preview card → who gets notified depending on the ping and DM subscriptions. */
export function AnnounceScenario() {
  const { tx } = useTx();
  const bus = useReport("announce", 3);
  const [text, setText] = useState("");
  const [ping, setPing] = useState<Ping>("role");
  const [dm, setDm] = useState(true);
  const [shown, setShown] = useState(false);
  const step = shown ? 3 : text.trim() ? 1 : 0;
  const groups: { who: string; gets: boolean; how: string }[] = [
    { who: tx("Подписаны на ЛС", "Subscribed to DMs"), gets: dm, how: dm ? tx("получат в личные сообщения", "get it in DMs") : tx("рассылка выключена", "DMs are off") },
    { who: tx("С ролью @Новости", "With the @News role"), gets: ping === "role" || ping === "everyone", how: ping === "role" ? tx("пинг роли", "role ping") : ping === "everyone" ? "@everyone" : tx("без пинга", "no ping") },
    { who: tx("Остальные участники", "Everyone else"), gets: ping === "everyone", how: ping === "everyone" ? "@everyone" : tx("увидят пост, без уведомления", "see the post, no notification") },
  ];

  return (
    <Frame step={step}
      steps={[tx("Текст", "Text"), tx("Карточка", "Card"), tx("Кто получит", "Who gets it")]}
      controls={
        <div className="ctl-stack">
          <TextField id="an-text" label={tx("Текст объявления", "Announcement text")} value={text} onChange={(v) => { setText(v); setShown(false); bus.step(v.trim() ? 1 : 0); }} max={160}
            placeholder={tx("Турнир в субботу в 19:00", "Tournament on Saturday at 7 pm")} />
          <Choice label={tx("Пинг", "Ping")} value={ping} onChange={(v) => { setPing(v); if (v === "role") bus.light("announce-roles"); }}
            options={[{ v: "none", label: tx("Без пинга", "No ping") }, { v: "role", label: "@" + tx("Новости", "News") }, { v: "everyone", label: "@everyone" }]} />
          <label className="check"><input type="checkbox" checked={dm} onChange={(e) => setDm(e.target.checked)} /> {tx("Отправить в ЛС подписчикам", "DM subscribers")}</label>
          <button type="button" className="btn btn--primary" disabled={!text.trim()} onClick={() => { setShown(true); bus.step(3); if (ping === "role") bus.light("announce-roles"); }}>{tx("Предпросмотр", "Preview")}</button>
        </div>
      }>
      <Channel name="announcements">
        {!shown ? <p className="dc__empty">{tx("Введи текст и нажми «Предпросмотр». Ничего не публикуется.", "Type a text and press Preview. Nothing is published.")}</p> : (
          <BotMessage>
            {ping !== "none" && <p className="msg__ping">{ping === "role" ? "@" + tx("Новости", "News") : "@everyone"}</p>}
            <GxCard title={<><Icon name="megaphone" size={18} /> {tx("Объявление", "Announcement")}</>}><p>{text}</p></GxCard>
          </BotMessage>
        )}
      </Channel>
      {shown && (
        <ul className="audience" aria-label={tx("Кто получит уведомление", "Who gets notified")}>
          {groups.map((g) => <li key={g.who} className={g.gets ? "is-yes" : "is-no"}><Icon name={g.gets ? "bell" : "close"} size={14} /> <strong>{g.who}</strong> — {g.how}</li>)}
        </ul>
      )}
    </Frame>
  );
}
