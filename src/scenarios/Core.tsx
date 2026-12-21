import { useState } from "react";
import { commands, type Audience } from "../data/commands";
import { moduleById, modules } from "../data/modules";
import { BotMessage, Channel, Choice, Frame, GxCard, Invoked, useReport, useTx } from "./kit";

/** /help lists only what the person can use (core/index.ts filters by role). Change the demo role to compare. */
export function CoreScenario() {
  const { tx, lang } = useTx();
  const bus = useReport("core", 2);
  const [role, setRole] = useState<Audience>("member");
  const [seen, setSeen] = useState<Audience[]>(["member"]);
  const allowed = (a: Audience) => (role === "owner" ? true : role === "staff" ? a !== "owner" : a === "member");
  const list = commands.filter((c) => allowed(c.audience));
  const byModule = modules.map((m) => ({ m, items: list.filter((c) => c.module === m.id) })).filter((g) => g.items.length);
  const pick = (r: Audience) => { setRole(r); const s = seen.includes(r) ? seen : [...seen, r]; setSeen(s); bus.step(Math.min(2, s.length)); };

  return (
    <Frame step={Math.min(2, seen.length)}
      steps={[tx("Справка участника", "Member's help"), tx("Другая роль", "Another role")]}
      controls={<Choice label={tx("Демо-роль", "Demo role")} value={role} onChange={pick}
        options={[{ v: "member", label: tx("Участник", "Member") }, { v: "staff", label: tx("Стафф", "Staff") }, { v: "owner", label: tx("Владелец", "Owner") }]} />}>
      <Channel name="bot-commands">
        <BotMessage>
          <Invoked who={tx("Вы", "You")} cmd="/help" />
          <GxCard title={tx(`Доступно вам: ${list.length} из ${commands.length}`, `Available to you: ${list.length} of ${commands.length}`)}>
            <ul className="helplist">
              {byModule.map(({ m, items }) => (
                <li key={m.id}><strong>{moduleById[m.id].short[lang]}</strong> <span className="muted small">{items.length}</span>
                  <span className="helplist__cmds">{items.slice(0, 3).map((c) => <code key={c.id} className="cmd">{c.name.split(" · ")[0]}</code>)}{items.length > 3 && <span className="muted small"> +{items.length - 3}</span>}</span>
                </li>
              ))}
            </ul>
          </GxCard>
        </BotMessage>
      </Channel>
    </Frame>
  );
}
