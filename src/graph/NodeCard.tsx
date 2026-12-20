import { Link } from "react-router";
import { commands } from "../data/commands";
import { moduleById, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { CopyButton } from "../components/CopyButton";
import { edgesOf } from "./layout";

export function NodeCard({ id, onClose, onSelect }: { id: ModuleId; onClose: () => void; onSelect: (id: ModuleId) => void }) {
  const { t, lang, to } = useLang();
  const m = moduleById[id];
  const links = edgesOf(id);
  const count = commands.filter((c) => c.module === id).length;
  return (
    <aside className="node-card panel" aria-labelledby={`nc-${id}`} aria-live="polite">
      <div className="node-card__head">
        <span className="node-card__icon"><Icon name={m.icon} size={22} /></span>
        <div>
          <h3 id={`nc-${id}`} className="node-card__title">{m.name[lang]}</h3>
          <p className="small muted">{t.forWhom[m.forWhom]}</p>
        </div>
        <button type="button" className="btn btn--icon btn--sm btn--ghost node-card__close" aria-label={t.graph.closeCard} onClick={onClose}><Icon name="close" /></button>
      </div>
      <p className="node-card__text">{m.summary[lang]}</p>
      <div className="example">
        <code className="example__code">{m.example}</code>
        <CopyButton text={m.example} />
      </div>
      {links.length > 0 && (
        <div className="node-card__links">
          <p className="label">{t.graph.connections}</p>
          <ul>
            {links.map((e) => {
              const other = e.from === id ? e.to : e.from;
              return (
                <li key={`${e.from}-${e.to}`}>
                  <button type="button" className="linkrow" onClick={() => onSelect(other)}>
                    <span className={`edge-key edge-key--${e.kind}`} aria-hidden="true" />
                    <span><strong>{moduleById[other].name[lang]}</strong> <span className="muted">{e.label[lang]}</span></span>
                    <span className="sr-only">({e.kind === "link" ? t.graph.link : t.graph.scenario})</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="node-card__actions">
        {m.demo && <Link className="btn btn--primary btn--sm" to={`${to("/demo")}?scenario=${m.demo}`}>{t.graph.openDemo}</Link>}
        <Link className="btn btn--sm" to={`${to("/commands")}?module=${id}`}>{t.graph.openCommands} <span className="muted">{count}</span></Link>
      </div>
    </aside>
  );
}
