import { useState } from "react";
import { BotMessage, Channel, Choice, DcButtons, Ephemeral, Frame, GxCard, useReport, useTx } from "./kit";

type Mode = "MULTI" | "EXCLUSIVE" | "TEMP";

/** Self-role panel in the bot's three confirmed modes: several, only one, temporary (duration_hours). */
export function RolesScenario() {
  const { tx } = useTx();
  const bus = useReport("roles", 2);
  const [mode, setMode] = useState<Mode>("MULTI");
  const [mine, setMine] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const roles = mode === "EXCLUSIVE" ? [tx("Русский", "Russian"), "English", "ქართული"] : [tx("Новости", "News"), tx("Шутеры", "Shooters"), tx("Стратегии", "Strategy")];
  const toggle = (r: string) => {
    setMsg(null);
    setMine((m) => {
      if (m.includes(r)) return m.filter((x) => x !== r);
      return mode === "EXCLUSIVE" ? [r] : [...m, r];
    });
    bus.light("roles-cards");
    bus.step(2);
  };

  return (
    <Frame step={mine.length ? 2 : 1}
      steps={[tx("Режим панели", "Panel mode"), tx("Роль на карточке", "Role on the card")]}
      controls={
        <div className="ctl-stack">
          <Choice label={tx("Режим панели", "Panel mode")} value={mode} onChange={(v) => { setMode(v); setMine([]); setMsg(null); bus.step(1); }}
            options={[{ v: "MULTI", label: tx("Несколько", "Several") }, { v: "EXCLUSIVE", label: tx("Только одна", "Only one") }, { v: "TEMP", label: tx("Временная", "Temporary") }]} />
        </div>
      }>
      <Channel name="roles">
        <BotMessage>
          <GxCard title={mode === "EXCLUSIVE" ? tx("Язык", "Language") : tx("Интересы", "Interests")}
            foot={mode === "EXCLUSIVE" ? tx("можно выбрать одну роль", "pick one role") : mode === "TEMP" ? tx("роль снимется через 24 ч", "the role is removed after 24 h") : tx("нажмите, чтобы взять или снять роль", "press to add or remove a role")} />
          <DcButtons>
            {roles.map((r) => <button key={r} type="button" className={`dcbtn ${mine.includes(r) ? "dcbtn--primary" : ""}`} aria-pressed={mine.includes(r)} onClick={() => toggle(r)}>{r}</button>)}
            <button type="button" className="dcbtn" onClick={() => setMsg(tx("Роль «Модератор» с опасными правами нельзя выдавать через панель.", "The Moderator role has dangerous permissions and can't be given out through a panel."))}>{tx("Модератор", "Moderator")}</button>
          </DcButtons>
          {msg && <Ephemeral tone="err">{msg}</Ephemeral>}
        </BotMessage>
      </Channel>
      <section className="mycard" aria-live="polite" aria-label={tx("Ваша карточка", "Your card")}>
        <p className="label">{tx("Ваша карточка", "Your card")}</p>
        {mine.length === 0 ? <p className="small muted">{tx("Ролей пока нет — нажми на роль в панели.", "No roles yet — press a role in the panel.")}</p>
          : <p>{mine.map((r) => <span key={r} className="rolechip rolechip--got">@{r}{mode === "TEMP" && <span className="muted"> · 24 {tx("ч", "h")}</span>}</span>)}</p>}
      </section>
    </Frame>
  );
}
