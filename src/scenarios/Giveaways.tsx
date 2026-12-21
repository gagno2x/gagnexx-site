import { useState } from "react";
import { Icon } from "../components/Icon";
import { BotMessage, Channel, Choice, DcButtons, Ephemeral, Frame, GxCard, Invoked, fairPick, useReport, useTx } from "./kit";

type Rule = "none" | "role" | "days";
const OTHERS = 7;

/**
 * Set the rules → publish → check your own entry → draw. The counter and the result come from one list of entrants.
 */
export function GiveawaysScenario() {
  const { tx } = useTx();
  const bus = useReport("giveaways", 4);
  const [prize, setPrize] = useState(0);
  const [winners, setWinners] = useState(1);
  const [rule, setRule] = useState<Rule>("role");
  const [hasRole, setHasRole] = useState(false);
  const [published, setPublished] = useState(false);
  const [entrants, setEntrants] = useState<string[]>([]);
  const [denied, setDenied] = useState<string | null>(null);
  const [won, setWon] = useState<string[] | null>(null);
  const prizes = [tx("Discord Nitro на месяц", "Discord Nitro for a month"), tx("Роль «Спонсор»", "Sponsor role"), tx("Ключ игры", "Game key")];
  const you = tx("Вы", "You");
  const step = won ? 4 : entrants.includes(you) ? 3 : published ? 2 : 0;

  const publish = () => {
    setPublished(true); setWon(null); setDenied(null);
    setEntrants(Array.from({ length: OTHERS }, (_, i) => tx(`Участник ${i + 1}`, `Member ${i + 1}`)));
    bus.step(1);
  };
  const enter = () => {
    if (entrants.includes(you)) { setEntrants((e) => e.filter((x) => x !== you)); setDenied(tx("Вы вышли из розыгрыша.", "You left the giveaway.")); return; }
    if (rule === "role") bus.light("giveaways-roles");
    if (rule === "role" && !hasRole) { setDenied(tx("Нужна роль @Активный. Вы не участвуете.", "You need the @Active role. You're not entered.")); return; }
    setDenied(null);
    setEntrants((e) => [...e, you]);
    bus.step(3);
  };
  const draw = () => {
    const pool = [...entrants];
    const out: string[] = [];
    for (let i = 0; i < Math.min(winners, pool.length); i++) { const w = fairPick(pool); out.push(w); pool.splice(pool.indexOf(w), 1); }
    setWon(out);
    bus.light("giveaways-cards");
    bus.step(4);
  };
  const ruleText = rule === "role" ? tx("Роль: @Активный", "Role: @Active") : rule === "days" ? tx("На сервере не меньше 7 дн.", "On the server for 7+ days") : tx("Без условий", "No requirements");

  return (
    <Frame step={step}
      steps={[tx("Условия", "Rules"), tx("Публикация", "Publish"), tx("Участие", "Entry"), tx("Победитель", "Winner")]}
      controls={
        <div className="ctl-stack">
          <Choice label={tx("Приз", "Prize")} value={prize} disabled={published} onChange={setPrize} options={prizes.map((p, i) => ({ v: i, label: p }))} />
          <Choice label={tx("Победителей", "Winners")} value={winners} disabled={published} onChange={setWinners} options={[{ v: 1, label: "1" }, { v: 2, label: "2" }]} />
          <Choice label={tx("Условие входа", "Entry rule")} value={rule} disabled={published} onChange={setRule}
            options={[{ v: "none", label: tx("Нет", "None") }, { v: "role", label: tx("Роль", "Role") }, { v: "days", label: tx("Стаж 7 дн.", "7 days") }]} />
          {rule === "role" && (
            <label className="check"><input type="checkbox" checked={hasRole} onChange={(e) => setHasRole(e.target.checked)} /> {tx("У вас есть роль @Активный", "You have the @Active role")}</label>
          )}
          <div className="row-actions">
            {!published && <button type="button" className="btn btn--primary" onClick={publish}>{tx("Опубликовать", "Publish")}</button>}
            {published && !won && <button type="button" className="btn btn--primary" onClick={draw} disabled={entrants.length === 0}>{tx("Подвести итог", "Draw winners")}</button>}
          </div>
        </div>
      }>
      <Channel name="giveaways">
        {!published ? <p className="dc__empty">{tx("Розыгрыш появится здесь после публикации.", "The giveaway appears here once published.")}</p> : (
          <BotMessage>
            <Invoked who={tx("Организатор", "Host")} cmd={`/giveaway start prize:${prizes[prize]} winners:${winners}`} />
            <GxCard tone={won ? "muted" : "accent"} title={<><Icon name="gift" size={18} /> {prizes[prize]}</>}
              foot={tx(`Участников: ${entrants.length}`, `Entrants: ${entrants.length}`)}>
              <p className="small">{tx("Условие", "Rule")}: {ruleText} · {tx("Победителей", "Winners")}: {winners}</p>
              <ul className="entrants" aria-label={tx("Список участников", "Entrants")}>
                {entrants.map((e) => <li key={e} className={`${e === you ? "is-you" : ""} ${won?.includes(e) ? "is-won" : ""}`}>{e}</li>)}
              </ul>
              {won && <p className="win" aria-live="polite"><Icon name="gift" size={16} /> {tx("Победитель", "Winner")}{won.length > 1 ? tx("и", "s") : ""}: <strong>{won.join(", ")}</strong>
                <span className="muted small"> · {tx(`из ${entrants.length} участников`, `out of ${entrants.length} entrants`)}</span></p>}
            </GxCard>
            {!won && <DcButtons><button type="button" className="dcbtn dcbtn--primary" onClick={enter} aria-pressed={entrants.includes(you)}>🎉 {entrants.includes(you) ? tx("Выйти", "Leave") : tx("Участвовать", "Enter")}</button></DcButtons>}
            {denied && <Ephemeral tone={denied.includes("@") ? "err" : "muted"}>{denied}</Ephemeral>}
          </BotMessage>
        )}
      </Channel>
    </Frame>
  );
}
