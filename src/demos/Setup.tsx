import { useState } from "react";
import { useLang } from "../i18n/useLang";
import { BotMessage, Channel, DcButtons, GxCard, Invoked, Steps } from "./ui";
import { Icon } from "../components/Icon";

type Profile = "gaming" | "community" | "team";

/** Approximate demo preview; the bot computes the real list on the server before applying. */
const PREVIEW: Record<Profile, { create: { ru: string; en: string }[]; modules: { ru: string; en: string }[] }> = {
  gaming: {
    create: [{ ru: "#🎉-розыгрыши", en: "#🎉-giveaways" }, { ru: "🔊 ➕ Создать комнату", en: "🔊 ➕ Create room" }, { ru: "#журнал-модерации", en: "#mod-log" }, { ru: "Роль «Участник»", en: "“Member” role" }],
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
  const [step, setStep] = useState(0); // 0 pick, 1 preview, 2 applied
  const ids: Profile[] = ["gaming", "community", "team"];

  return (
    <div className="scenario">
      <div className="scenario__side">
        <Steps items={[s.step1, s.step2]} current={step === 0 ? 0 : step === 1 ? 1 : 2} />
        <p className="small muted">{s.approx}</p>
      </div>
      <Channel name="admin" live>
        <BotMessage>
          <Invoked who={t.demo.you} cmd="/gx setup" />
          <GxCard title={<><Icon name="setup" size={18} /> /gx setup <span className="muted small">{s.stepsOf(Math.min(step + 1, 3), 3)}</span></>}>
            {step === 0 && (
              <div className="profiles" role="radiogroup" aria-label={s.profile}>
                {ids.map((id) => (
                  <button key={id} type="button" role="radio" aria-checked={profile === id} className="profile" onClick={() => setProfile(id)}>
                    <span className="lamp" />
                    <span><strong>{s.profiles[id]}</strong><span className="small muted">{s.profileHint[id]}</span></span>
                  </button>
                ))}
              </div>
            )}
            {step >= 1 && profile && (
              <div className="diff">
                <p className="label">{s.preview}: {s.profiles[profile]}</p>
                <div className="diff__cols">
                  <div>
                    <p className="small muted">{s.create}</p>
                    <ul>{PREVIEW[profile].create.map((c) => <li key={c.en}><span className="diff__plus" aria-hidden="true">+</span> {c[lang]}</li>)}</ul>
                  </div>
                  <div>
                    <p className="small muted">{s.enable}</p>
                    <ul>{PREVIEW[profile].modules.map((c) => <li key={c.en}><span className="diff__on" aria-hidden="true">●</span> {c[lang]}</li>)}</ul>
                  </div>
                </div>
                <p className="small muted">{s.untouched}</p>
              </div>
            )}
            {step === 2 && <p className="gxcard__result"><Icon name="check" size={16} /> {s.applied}</p>}
          </GxCard>
          <DcButtons>
            {step === 1 && <button type="button" className="dcbtn" onClick={() => setStep(0)}>{s.back}</button>}
            {step === 0 && <button type="button" className="dcbtn dcbtn--primary" disabled={!profile} onClick={() => setStep(1)}>{s.next}</button>}
            {step === 1 && <button type="button" className="dcbtn dcbtn--ok" onClick={() => setStep(2)}>{s.apply}</button>}
          </DcButtons>
        </BotMessage>
      </Channel>
    </div>
  );
}
