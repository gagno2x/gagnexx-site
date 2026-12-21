import { useState } from "react";
import { Icon } from "../components/Icon";
import { Frame, TextField, useReport, useTx, useFlash } from "./kit";

/** Join to create → rename → limit → lock → hand over. Every change shows on the room card itself. */
export function VoiceScenario() {
  const { tx } = useTx();
  const bus = useReport("voice", 5);
  const you = tx("Вы", "You"), other = tx("Участник", "Member");
  const [made, setMade] = useState(false);
  const [name, setName] = useState("");
  const [draft, setDraft] = useState("");
  const [limit, setLimit] = useState(0);
  const [locked, setLocked] = useState(false);
  const [owner, setOwner] = useState(you);
  const [done, setDone] = useState<number[]>([]);
  const [last, setLast] = useState("");
  const flash = useFlash(last);
  const mark = (s: number, what: string) => { const d = done.includes(s) ? done : [...done, s]; setDone(d); bus.step(d.length); setLast(what + Date.now()); };
  const roomName = name || `🔊 ${you}`;
  const isOwner = owner === you;

  return (
    <Frame step={done.length}
      steps={[tx("Создание", "Create"), tx("Имя", "Name"), tx("Лимит", "Limit"), tx("Закрыть вход", "Lock"), tx("Смена владельца", "Hand over")]}
      note={tx("Управлять комнатой может только владелец. Пустая комната удаляется сама.", "Only the owner controls the room. An empty room deletes itself.")}
      controls={!made ? (
        <button type="button" className="btn btn--primary" onClick={() => { setMade(true); mark(1, "made"); bus.light("voice-levels"); }}>
          <Icon name="voice" size={16} /> {tx("Войти в «➕ Создать комнату»", "Join “➕ Create a room”")}
        </button>
      ) : (
        <div className="ctl-stack">
          <div className="inline-form">
            <TextField id="vc-name" label={tx("Имя комнаты", "Room name")} value={draft} onChange={setDraft} max={40} placeholder={tx("Вечерний рейд", "Evening raid")} />
            <button type="button" className="btn" disabled={!isOwner || !draft.trim()} onClick={() => { setName(draft.trim()); mark(2, "name"); }}>{tx("Переименовать", "Rename")}</button>
          </div>
          <div className="field">
            <span className="label" id="vc-lim">{tx("Лимит", "Limit")}</span>
            <div className="stepper" role="group" aria-labelledby="vc-lim">
              <button type="button" className="btn btn--icon" aria-label={tx("Меньше", "Fewer")} disabled={!isOwner || limit === 0} onClick={() => { setLimit((l) => Math.max(0, l - 1)); mark(3, "lim"); }}>−</button>
              <output aria-live="polite">{limit === 0 ? tx("без лимита", "no limit") : limit}</output>
              <button type="button" className="btn btn--icon" aria-label={tx("Больше", "More")} disabled={!isOwner || limit === 99} onClick={() => { setLimit((l) => Math.min(99, l + 1)); mark(3, "lim"); }}>+</button>
            </div>
          </div>
          <div className="row-actions">
            <button type="button" className="btn" disabled={!isOwner} aria-pressed={locked} onClick={() => { setLocked((v) => !v); mark(4, "lock"); }}>
              <Icon name="lock" size={16} /> {locked ? tx("Открыть вход", "Unlock") : tx("Закрыть вход", "Lock")}
            </button>
            <button type="button" className="btn" disabled={!isOwner} onClick={() => { setOwner(other); mark(5, "own"); }}>{tx("Передать владение: Участник", "Hand over to: Member")}</button>
          </div>
          {!isOwner && <p className="hint">{tx("Теперь владелец — Участник. Ваши кнопки управления отключены.", "The Member owns the room now. Your controls are off.")}</p>}
        </div>
      )}>
      {!made ? <p className="dc__empty panel-empty">{tx("Комнаты пока нет.", "No room yet.")}</p> : (
        <section className={`room ${flash ? "is-fresh" : ""}`} aria-label={tx("Карточка комнаты", "Room card")}>
          <header className="room__head">
            <span className="room__name">{roomName}</span>
            {locked && <span className="chip"><Icon name="lock" size={12} /> {tx("вход закрыт", "locked")}</span>}
          </header>
          <dl className="room__meta">
            <div><dt>{tx("Владелец", "Owner")}</dt><dd>{owner}</dd></div>
            <div><dt>{tx("Лимит", "Limit")}</dt><dd>{limit === 0 ? tx("нет", "none") : `2 / ${limit}`}</dd></div>
          </dl>
          <ul className="room__people">
            <li>{you}{owner === you && <span className="muted small"> · {tx("владелец", "owner")}</span>}</li>
            <li>{other}{owner === other && <span className="muted small"> · {tx("владелец", "owner")}</span>}</li>
          </ul>
          <p className="small muted">{tx("Вас двое — минуты в комнате дают опыт в «Уровнях».", "There are two of you, so minutes here earn XP in Levels.")}</p>
        </section>
      )}
    </Frame>
  );
}
