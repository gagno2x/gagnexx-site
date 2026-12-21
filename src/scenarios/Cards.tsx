import { useEffect, useState } from "react";
import { BotMessage, Channel, Choice, Frame, GxCard, Invoked, useReport, useTx } from "./kit";

/**
 * Member / Staff view of /gx profile with a made-up profile and no personal data. The public card never shows
 * moderation cases (gx/profile.ts); staff get those only in staff tools such as /gx brief.
 */
export function CardsScenario() {
  const { tx } = useTx();
  const bus = useReport("cards", 2);
  const [view, setView] = useState<"member" | "staff">("member");
  const [hidden, setHidden] = useState(false);
  const [seen, setSeen] = useState<string[]>(["member"]);
  useEffect(() => { bus.light("levels-cards"); bus.light("roles-cards"); bus.light("giveaways-cards"); bus.light("fun-cards"); bus.step(1); }, [bus]);
  const pick = (v: "member" | "staff") => { setView(v); const s = seen.includes(v) ? seen : [...seen, v]; setSeen(s); bus.step(s.length); };

  return (
    <Frame step={seen.length}
      steps={[tx("Карточка участника", "Member's card"), tx("Взгляд стаффа", "Staff view")]}
      controls={
        <div className="ctl-stack">
          <Choice label={tx("Смотреть как", "View as")} value={view} onChange={pick} options={[{ v: "member", label: tx("Участник", "Member") }, { v: "staff", label: tx("Стафф", "Staff") }]} />
          <label className="check"><input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} /> {tx("Владелец карточки скрыл её", "The card's owner hid it")}</label>
        </div>
      }>
      <Channel name="bot-commands">
        <BotMessage>
          <Invoked who={view === "staff" ? tx("Модератор", "Moderator") : tx("Участник", "Member")} cmd={tx("/gx profile user:@Игрок", "/gx profile user:@Player")} />
          {hidden ? <GxCard tone="muted" title={tx("Участник скрыл свою карточку.", "This member has hidden their card.")} /> : (
            <GxCard title={tx("Игрок", "Player")} foot={tx("Публичная карточка: дел модерации здесь нет", "Public card: no moderation cases here")}>
              <dl className="gxfields">
                <div><dt>{tx("Уровень", "Level")}</dt><dd>7 · {tx("место", "rank")} #14</dd></div>
                <div><dt>{tx("Интересы", "Interests")}</dt><dd><span className="rolechip">@{tx("Шутеры", "Shooters")}</span> <span className="rolechip">@{tx("Новости", "News")}</span></dd></div>
                <div><dt>{tx("Розыгрыши", "Giveaways")}</dt><dd>{tx("участий 4 · побед 1", "entered 4 · won 1")}</dd></div>
                <div><dt>{tx("Активность", "Activity")}</dt><dd>{tx("сообщений 812 · голос 340 мин", "messages 812 · voice 340 min")}</dd></div>
                <div><dt>{tx("Тёплые моменты", "Warm moments")}</dt><dd>🤗 9 · 🫶 4</dd></div>
              </dl>
            </GxCard>
          )}
          {view === "staff" && (
            <GxCard tone="muted" title={tx("Только для стаффа · /gx brief", "Staff only · /gx brief")}>
              <p className="small">{tx("Дела, жалобы и тикеты стафф видит в своих инструментах: /gx brief, /case. В публичную карточку они не попадают.",
                "Staff see cases, reports and tickets in their own tools: /gx brief, /case. They never reach the public card.")}</p>
            </GxCard>
          )}
        </BotMessage>
      </Channel>
    </Frame>
  );
}
