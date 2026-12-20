import { Link } from "react-router";
import { commands } from "../data/commands";
import { moduleById, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { CopyButton } from "../components/CopyButton";
import { Icon } from "../components/Icon";
import { edgesOf } from "../graph/layout";

const DEMO_FOR: Partial<Record<ModuleId, string>> = { giveaways: "giveaway", tickets: "tickets", voice: "voice", levels: "levels", fun: "fun-actions", setup: "setup" };

/** What a module does, when it's needed, a few real commands to copy and links onward. One data source for all views. */
export function ModuleDetails({ id, headingLevel = 3, showLinks = false, onSelect }: { id: ModuleId; headingLevel?: 2 | 3; showLinks?: boolean; onSelect?: (id: ModuleId) => void }) {
  const { t, lang, to } = useLang();
  const c = t.catalog;
  const m = moduleById[id];
  const cmds = commands.filter((x) => x.module === id);
  const top = cmds.filter((x) => x.example).slice(0, 3);
  const demo = DEMO_FOR[id];
  const H = `h${headingLevel + 1}` as "h3" | "h4";
  return (
    <div className="mdetails">
      <div className="mdetails__cols">
        <div><H className="label">{c.whatFor}</H><p>{m.summary[lang]}</p></div>
        <div><H className="label">{c.when}</H><p>{m.when[lang]}</p></div>
      </div>
      {top.length > 0 && (
        <div>
          <H className="label">{c.commands}</H>
          <ul className="mini-cmds">
            {top.map((x) => (
              <li key={x.id}>
                <code className="mini-cmds__code">{x.example}</code>
                <span className="mini-cmds__desc">{x.desc[lang]}</span>
                <CopyButton text={x.example!} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {showLinks && onSelect && edgesOf(id).length > 0 && (
        <div>
          <H className="label">{c.connections}</H>
          <ul className="links-list">
            {edgesOf(id).map((e) => {
              const other = e.from === id ? e.to : e.from;
              return (
                <li key={`${e.from}-${e.to}`}>
                  <button type="button" className="linkrow" onClick={() => onSelect(other)}>
                    <span className={`edge-key edge-key--${e.kind}`} aria-hidden="true" />
                    <span><strong>{moduleById[other].name[lang]}</strong> <span className="muted">{e.label[lang]}</span></span>
                    <span className="sr-only">({e.kind === "link" ? c.link : c.scenario})</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
      <div className="row-actions">
        <Link className="btn btn--sm" to={`${to("/commands")}?module=${id}`}><Icon name="list" size={16} /> {c.allCommands(cmds.length)}</Link>
        {demo && <Link className="btn btn--sm btn--quiet" to={`${to("/demo")}?scenario=${demo}`}><Icon name="play" size={16} /> {c.tryDemo}</Link>}
      </div>
    </div>
  );
}
