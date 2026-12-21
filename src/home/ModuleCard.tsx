import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { commands, type Command } from "../data/commands";
import { INTENTS } from "../data/commandDetails";
import { groupOf, groups } from "../data/groups";
import { linksOf } from "../data/links";
import { moduleById, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { CopyButton } from "../components/CopyButton";
import { SCENARIO } from "../scenarios";

/** A module's most useful commands: the first of each intent group, then the rest, in catalog order. */
export function topCommands(m: ModuleId, n = 4): Command[] {
  const all = commands.filter((c) => c.module === m);
  const firsts = (INTENTS[m] ?? []).map(([, ids]) => all.find((c) => ids.includes(c.id))).filter((c): c is Command => !!c);
  const rest = all.filter((c) => !firsts.includes(c));
  return [...firsts, ...rest].slice(0, n);
}

const TX = {
  ru: { links: "Связи", cmds: "Команды", all: (n: number) => `Все команды модуля (${n})`, tryIt: "Попробовать", hide: "Свернуть пример", reset: "Сбросить", close: "Свернуть ветку", who: { member: "Участники", staff: "Стафф", owner: "Владельцы" }, none: "Работает сам по себе, без связей с другими модулями." },
  en: { links: "Connections", cmds: "Commands", all: (n: number) => `All module commands (${n})`, tryIt: "Try it", hide: "Hide the example", reset: "Reset", close: "Collapse branch", who: { member: "Members", staff: "Staff", owner: "Owners" }, none: "Works on its own, with no links to other modules." },
};

/**
 * The card for one module, used by the graph and the touch tree. One action, Try it, runs the module's scenario
 * right in the card, so a result shows in the card and on the branch at the same time.
 */
export function ModuleCard({ id, onSelect, onClose, headingLevel = 3, autoTry = false }: {
  id: ModuleId; onSelect?: (m: ModuleId) => void; onClose?: () => void; headingLevel?: 2 | 3 | 4; autoTry?: boolean;
}) {
  const { lang, to } = useLang();
  const x = TX[lang];
  const m = moduleById[id];
  const g = groups.find((gr) => gr.id === groupOf(id))!;
  const [trying, setTrying] = useState(autoTry);
  const [run, setRun] = useState(0);
  const total = commands.filter((c) => c.module === id).length;
  const rel = linksOf(id);
  const Scn = SCENARIO[id];
  const H = `h${headingLevel}` as "h2";
  const body = useRef<HTMLDivElement>(null);
  const prev = useRef(id);
  // A new module in the same card starts closed and scrolled to the top; the card itself stays in place.
  useEffect(() => {
    if (prev.current === id) return;
    prev.current = id;
    body.current?.scrollTo({ top: 0 });
  }, [id]);

  return (
    <article className="mcard" aria-labelledby={`mc-${id}`}>
      <header className="mcard__head">
        <span className="mcard__icon" aria-hidden="true"><Icon name={m.icon} size={20} /></span>
        <div className="mcard__titles">
          <span className="mcard__group">{g.caption[lang]}</span>
          <H id={`mc-${id}`} className="mcard__name">{m.name[lang]}</H>
        </div>
        {onClose && <button type="button" className="btn btn--icon btn--quiet mcard__close" aria-label={x.close} onClick={onClose}><Icon name="close" size={18} /></button>}
      </header>
      <div className="mcard__body" ref={body}>
        <p className="mcard__tag">{m.tagline[lang]}</p>
        <p className="mcard__sum">{m.summary[lang]}</p>

        <div className="mcard__try">
          <button type="button" className={`btn btn--sm ${trying ? "" : "btn--primary"}`} aria-expanded={trying} aria-controls={`scn-${id}`} onClick={() => setTrying((v) => !v)}>
            <Icon name={trying ? "close" : "play"} size={14} /> {trying ? x.hide : x.tryIt}
          </button>
          {trying && <button type="button" className="btn btn--sm btn--quiet" onClick={() => setRun((r) => r + 1)}><Icon name="reset" size={14} /> {x.reset}</button>}
        </div>
        {trying && <div id={`scn-${id}`} className="mcard__scn"><Scn key={`${id}-${run}`} /></div>}

        <h4 className="mcard__h">{x.links}</h4>
        {rel.length === 0 ? <p className="small muted">{x.none}</p> : (
          <ul className="mcard__links">
            {rel.map((l) => {
              const other = l.from === id ? l.to : l.from;
              return (
                <li key={l.id} data-link={l.id}>
                  <button type="button" className="linkrow" onClick={() => onSelect?.(other)} disabled={!onSelect}>
                    <span className="linkrow__path">{moduleById[l.from].short[lang]} <span aria-hidden="true">→</span><span className="sr-only">,</span> {moduleById[l.to].short[lang]}</span>
                    <span className="linkrow__label">{l.label[lang]}</span>
                  </button>
                  <p className="small muted">{l.why[lang]}</p>
                </li>
              );
            })}
          </ul>
        )}

        <h4 className="mcard__h">{x.cmds}</h4>
        <ul className="mcard__cmds">
          {topCommands(id).map((c) => (
            <li key={c.id}>
              <div className="mcard__cmd"><code>{c.name}</code><span className={`aud aud--${c.audience}`}>{x.who[c.audience]}</span></div>
              <p className="small muted">{c.desc[lang]}</p>
              {c.example && <span className="example"><code className="example__code">{c.example}</code><CopyButton text={c.example} /></span>}
            </li>
          ))}
        </ul>
        <Link className="btn btn--text btn--sm" to={`${to("/commands")}?module=${id}`}>{x.all(total)} <Icon name="arrow" size={14} /></Link>
      </div>
    </article>
  );
}
