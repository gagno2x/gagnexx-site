import { useState } from "react";
import { Icon } from "../components/Icon";
import { moduleById, type ModuleId } from "../data/modules";
import { Choice, Frame, useReport, useTx } from "./kit";

type Profile = "gaming" | "community" | "team";
/** Modules and ticket topics per profile, as in gx/setup.ts. */
const PROFILES: Record<Profile, { modules: ModuleId[]; topics: { ru: string; en: string }[] }> = {
  gaming: { modules: ["giveaways", "moderation", "tickets", "roles", "levels", "fun", "suggestions", "confessions", "custom", "voice", "announce", "utility"],
    topics: [{ ru: "Поддержка", en: "Support" }, { ru: "Баг", en: "Bug" }, { ru: "Жалоба", en: "Report" }, { ru: "Апелляция", en: "Appeal" }] },
  community: { modules: ["giveaways", "moderation", "tickets", "roles", "levels", "fun", "suggestions", "confessions", "custom", "voice", "announce", "utility"],
    topics: [{ ru: "Поддержка", en: "Support" }, { ru: "Вопрос", en: "Question" }, { ru: "Жалоба", en: "Report" }] },
  team: { modules: ["moderation", "tickets", "roles", "suggestions", "voice", "announce", "utility"],
    topics: [{ ru: "Вопрос", en: "Question" }, { ru: "Заявка", en: "Request" }] },
};

/** Pick a server profile → see the list of changes → apply in the demo → get a diagnostics result. */
export function SetupScenario() {
  const { tx, lang } = useTx();
  const bus = useReport("setup", 4);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [stage, setStage] = useState(0);
  const go = (s: number) => { setStage(s); bus.step(s); };
  const p = profile ? PROFILES[profile] : null;
  const names: Record<Profile, string> = { gaming: tx("Игровой сервер", "Gaming server"), community: tx("Сообщество", "Community"), team: tx("Команда", "Team") };

  return (
    <Frame step={stage}
      steps={[tx("Профиль", "Profile"), tx("Изменения", "Changes"), tx("Применение", "Apply"), tx("Диагностика", "Diagnostics")]}
      note={tx("Настоящий мастер тоже сначала показывает изменения и ничего не трогает до подтверждения.", "The real wizard also shows the changes first and touches nothing until you confirm.")}
      controls={
        <div className="ctl-stack">
          <Choice label={tx("Профиль сервера", "Server profile")} value={profile ?? ("" as Profile)} disabled={stage >= 3} onChange={(v) => { setProfile(v); go(1); }}
            options={(Object.keys(PROFILES) as Profile[]).map((k) => ({ v: k, label: names[k] }))} />
          <div className="row-actions">
            {stage === 1 && <button type="button" className="btn btn--primary" onClick={() => go(2)}>{tx("Посмотреть изменения", "Review changes")}</button>}
            {stage === 2 && <button type="button" className="btn btn--primary" onClick={() => { go(3); bus.light("setup-tickets"); }}>{tx("Применить в демо", "Apply in the demo")}</button>}
            {stage === 3 && <button type="button" className="btn btn--primary" onClick={() => { go(4); bus.light("tickets-setup"); }}><Icon name="check" size={16} /> /gx check</button>}
          </div>
        </div>
      }>
      {!p ? <p className="dc__empty panel-empty">{tx("Выбери профиль.", "Pick a profile.")}</p> : (
        <div className="setup-out">
          {stage >= 2 && (
            <section className="plan" aria-label={tx("Список изменений", "List of changes")}>
              <p className="label">{tx("Будет включено", "Will be turned on")} · {p.modules.length}</p>
              <p className="plan__mods">{p.modules.map((m) => <span key={m} className="chip">{moduleById[m].short[lang]}</span>)}</p>
              <p className="label">{tx("Темы тикетов", "Ticket topics")}</p>
              <p className="plan__mods">{p.topics.map((t) => <span key={t.en} className="chip">{t[lang]}</span>)}</p>
              <p className="label">{tx("Каналы", "Channels")}</p>
              <p className="plan__mods"><code className="cmd">#support</code> <code className="cmd">#mod-log</code> <code className="cmd">#giveaways</code></p>
            </section>
          )}
          {stage === 1 && <p className="small muted">{tx(`Профиль «${names[profile!]}». Нажми «Посмотреть изменения».`, `Profile: ${names[profile!]}. Press Review changes.`)}</p>}
          {stage >= 3 && <p className="ok-text small" aria-live="polite"><Icon name="check" size={14} /> {tx("Применено: модули включены, темы и каналы созданы.", "Applied: modules on, topics and channels created.")}</p>}
          {stage === 4 && (
            <ul className="diag" aria-label={tx("Результат /gx check", "/gx check result")}>
              <li className="is-ok"><Icon name="check" size={14} /> {tx("Тикеты: права на приватные каналы есть", "Tickets: private channel permissions are in place")}</li>
              <li className="is-ok"><Icon name="check" size={14} /> {tx("Журнал модерации: #mod-log", "Moderation log: #mod-log")}</li>
              <li className="is-warn"><Icon name="alert" size={14} /> {tx("Роль бота ниже роли «Модератор» — поднимите её, чтобы бот мог выдавать роли", "The bot's role is below Moderator — move it up so the bot can give roles")}</li>
            </ul>
          )}
        </div>
      )}
    </Frame>
  );
}
