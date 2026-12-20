import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { BotMessage, Channel, DcButtons, GxCard, Invoked, Scenario } from "./ui";

type Profile = "gaming" | "community" | "team";
type L = { ru: string; en: string };

/** Approximate demo preview; the bot computes the real list on the server before applying. */
const PREVIEW: Record<Profile, { create: L[]; modules: L[] }> = {
  gaming: {
    create: [{ ru: "#🎉-розыгрыши", en: "#🎉-giveaways" }, { ru: "🔊 Создать комнату", en: "🔊 Create room" }, { ru: "#журнал-модерации", en: "#mod-log" }, { ru: "Роль «Участник»", en: "“Member” role" }],
    modules: [{ ru: "Розыгрыши", en: "Giveaways" }, { ru: "Голосовые комнаты", en: "Voice rooms" }, { ru: "Уровни", en: "Levels" }, { ru: "Развлечения", en: "Fun" }],
  },
  community: {
    create: [{ ru: "#👋-добро-пожаловать", en: "#👋-welcome" }, { ru: "#📜-правила", en: "#📜-rules" }, { ru: "#💡-идеи", en: "#💡-ideas" }, { ru: "#журнал-модерации", en: "#mod-log" }],
    modules: [{ ru: "Роли и приветствия", en: "Roles & welcome" }, { ru: "Идеи", en: "Suggestions" }, { ru: "Анонимки", en: "Confessions" }, { ru: "Уровни", en: "Levels" }],
  },
  team: {
    create: [{ ru: "Категория «Поддержка»", en: "“Support” category" }, { ru: "#📣-объявления", en: "#📣-announcements" }, { ru: "#журнал-модерации", en: "#mod-log" }, { ru: "Роль «Стафф»", en: "“Staff” role" }],
    modules: [{ ru: "Тикеты", en: "Tickets" }, { ru: "Объявления", en: "Announcements" }, { ru: "Утилиты", en: "Utilities" }, { ru: "Модерация", en: "Moderation" }],
  },
};

export function SetupDemo() {
  const { t, lang } = useLang();
  const s = t.demo.setup;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [step, setStep] = useState(0);
  const ids: Profile[] = ["gaming", "community", "team"];

  return (
    <Scenario steps={s.steps} current={step === 2 ? 3 : step} controls={<p className="hint">{s.approx}</p>}>
      <Channel name="admin">
        <BotMessage>
          <Invoked who={t.demo.you} cmd="/gx setup" />
          <GxCard tone={step === 2 ? "ok" : "accent"} title={<><Icon name="setup" size={18} /> /gx setup</>}>
            {step === 0 && (
              <div className="profiles" role="radiogroup" aria-label={s.profile}>
                {ids.map((id) => (
                  <button key={id} type="button" role="radio" aria-checked={profile === id} className="profile" onClick={() => setProfile(id)}>
                    <strong>{s.profiles[id]}</strong><span className="small muted">{s.profileHint[id]}</span>
                  </button>
                ))}
              </div>
            )}
            {step >= 1 && profile && (
              <div className="diff">
                <p className="label">{s.preview}: {s.profiles[profile]}</p>
                <div className="diff__cols">
                  <div><p className="small muted">{s.create}</p><ul>{PREVIEW[profile].create.map((c) => <li key={c.en}><span className="diff__plus" aria-hidden="true">+</span> {c[lang]}</li>)}</ul></div>
                  <div><p className="small muted">{s.enable}</p><ul>{PREVIEW[profile].modules.map((c) => <li key={c.en}><span className="diff__on" aria-hidden="true">●</span> {c[lang]}</li>)}</ul></div>
                </div>
                <p className="small muted">{s.untouched}</p>
              </div>
            )}
            {step === 2 && <p className="gxcard__result" role="status"><Icon name="check" size={16} /> {s.applied}</p>}
          </GxCard>
          <DcButtons>
            {step === 0 && <button type="button" className="dcbtn dcbtn--primary" disabled={!profile} onClick={() => setStep(1)}>{s.next}</button>}
            {step === 1 && <><button type="button" className="dcbtn" onClick={() => setStep(0)}>{s.back}</button><button type="button" className="dcbtn dcbtn--ok" onClick={() => setStep(2)}>{s.apply}</button></>}
          </DcButtons>
        </BotMessage>
      </Channel>
    </Scenario>
  );
}
