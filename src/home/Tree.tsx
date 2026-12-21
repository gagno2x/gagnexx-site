import { useEffect, useRef, useState } from "react";
import { groups, groupOf, type GroupId } from "../data/groups";
import { linksOf } from "../data/links";
import { moduleById, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { ModuleCard } from "./ModuleCard";

/**
 * Touch screens and narrow windows: the same graph as expanding branches. Group → module → the same card as on
 * the desktop graph. One module open at a time; opening another keeps your scroll position on the new card.
 */
export function Tree({ initial }: { initial?: ModuleId | null }) {
  const { lang } = useLang();
  const [group, setGroup] = useState<GroupId | null>(initial ? groupOf(initial) : null);
  const [open, setOpen] = useState<ModuleId | null>(initial ?? null);
  const cardRef = useRef<HTMLDivElement>(null);
  const jump = useRef(false);

  useEffect(() => {
    if (!jump.current || !open) return;
    jump.current = false;
    cardRef.current?.scrollIntoView({ block: "nearest" });
  }, [open]);

  const select = (m: ModuleId) => { jump.current = true; setGroup(groupOf(m)); setOpen(m); };

  return (
    <div className="tree" role="list" aria-label={lang === "ru" ? "Модули по веткам" : "Modules by branch"}>
      {groups.map((g) => {
        const gOpen = group === g.id;
        return (
          <div key={g.id} role="listitem" className={`tree__group ${gOpen ? "is-open" : ""}`}>
            <button type="button" className="tree__branch" aria-expanded={gOpen} aria-controls={`tb-${g.id}`} onClick={() => setGroup(gOpen ? null : g.id)}>
              <span className="tree__name">{g.name[lang]}</span>
              <span className="tree__cap">{g.caption[lang]} · {g.items.length}</span>
              <Icon name="chevron" size={18} className="tree__chev" />
            </button>
            {gOpen && (
              <ul id={`tb-${g.id}`} className="tree__mods">
                {g.items.map((m) => {
                  const on = open === m;
                  const n = linksOf(m).length;
                  return (
                    <li key={m} className={on ? "is-open" : ""}>
                      <button type="button" className="tree__mod" aria-expanded={on} aria-controls={`tc-${m}`} onClick={() => setOpen(on ? null : m)}>
                        <span className="tree__dot" aria-hidden="true"><Icon name={moduleById[m].icon} size={16} /></span>
                        <span className="tree__mname">{moduleById[m].name[lang]}</span>
                        {n > 0 && <span className="tree__links">{lang === "ru" ? `связей: ${n}` : `links: ${n}`}</span>}
                      </button>
                      {on && <div id={`tc-${m}`} ref={cardRef} className="tree__card"><ModuleCard key={m} id={m} headingLevel={4} onSelect={select} onClose={() => setOpen(null)} /></div>}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}
