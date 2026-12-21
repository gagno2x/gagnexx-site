import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useSearchParams } from "react-router";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { groups, groupOf } from "../data/groups";
import { linksOf } from "../data/links";
import { moduleById, type ModuleId } from "../data/modules";
import { SCENARIO, scenarioParam, toModule } from "../scenarios";
import { useBus } from "./bus";

const ORDER: ModuleId[] = groups.flatMap((g) => g.items);

/** The module and its real connections; links used by the last action light up. */
function BranchStrip({ id }: { id: ModuleId }) {
  const { lang } = useLang();
  const bus = useBus();
  const rel = linksOf(id);
  const g = groups.find((gr) => gr.id === groupOf(id))!;
  const lit = new Set(bus.module === id ? bus.lit : []);
  return (
    <figure className="branch" aria-label={lang === "ru" ? "Ветка модуля и его связи" : "Module branch and its links"}>
      <span className="branch__main">{moduleById[id].short[lang]}<span className="muted small">· {g.name[lang]}</span></span>
      {rel.length === 0 ? <span className="branch__solo">{lang === "ru" ? "Модуль работает сам по себе." : "This module works on its own."}</span> : (
        <ul className="branch__links">
          {rel.map((l) => {
            const other = l.from === id ? l.to : l.from;
            const on = lit.has(l.id);
            return (
              <li key={l.id} className={on ? "is-lit" : ""}>
                {moduleById[other].short[lang]} <span className="muted small">· {l.label[lang]}</span>
                {on && <span className="sr-only">{lang === "ru" ? " — связь сработала" : " — link used"}</span>}
              </li>
            );
          })}
        </ul>
      )}
    </figure>
  );
}

/**
 * Full demo: all 16 modules, grouped like the graph's branches. Wide screens: grouped radio list; narrow screens:
 * a select. The backdrop draws the scenario's route; the branch strip shows which links the last action used.
 */
export function DemoShell() {
  const { t, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const current = toModule(params.get("scenario"));
  const [run, setRun] = useState(0);
  const tabs = useRef<Partial<Record<ModuleId, HTMLButtonElement | null>>>({});
  const headRef = useRef<HTMLHeadingElement>(null);
  const [focusHead, setFocusHead] = useState(false);

  const choose = (id: ModuleId, focusTab = false) => {
    setParams((p) => { const n = new URLSearchParams(p); n.set("scenario", scenarioParam(id)); return n; }, { replace: true, preventScrollReset: true });
    if (focusTab) tabs.current[id]?.focus();
  };
  useEffect(() => { if (focusHead) { headRef.current?.focus(); setFocusHead(false); } }, [focusHead, current]);

  const onKey = (e: KeyboardEvent) => {
    const i = ORDER.indexOf(current);
    let n = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") n = (i + 1) % ORDER.length;
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") n = (i - 1 + ORDER.length) % ORDER.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = ORDER.length - 1;
    if (n < 0) return;
    e.preventDefault();
    choose(ORDER[n]!, true);
  };
  const View = SCENARIO[current];
  const m = moduleById[current];

  return (
    <div className="demo">
      <div className="demo__pick">
        <div className="field demo__select">
          <label htmlFor="demo-select">{t.demo.choose}</label>
          <span className="select-wrap">
            <select id="demo-select" className="select" value={current} onChange={(e) => choose(e.target.value as ModuleId)}>
              {groups.map((g) => <optgroup key={g.id} label={g.name[lang]}>{g.items.map((id) => <option key={id} value={id}>{moduleById[id].name[lang]}</option>)}</optgroup>)}
            </select>
          </span>
        </div>
        <div className="demo__list" role="radiogroup" aria-label={t.demo.choose} onKeyDown={onKey}>
          {groups.map((g) => (
            <div key={g.id} className="demo__grp">
              <p className="demo__grpname">{g.name[lang]}</p>
              {g.items.map((id) => (
                <button key={id} ref={(el) => { tabs.current[id] = el; }} type="button" role="radio" aria-checked={current === id} tabIndex={current === id ? 0 : -1}
                  className="demo__item" onClick={() => { choose(id); setFocusHead(false); }}>
                  <Icon name={moduleById[id].icon} size={16} /> {moduleById[id].name[lang]}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
      <section className="demo__panel panel" aria-labelledby="demo-title">
        <header className="demo__head">
          <span className="badge-demo"><span className="dot" aria-hidden="true" />{t.common.demoBadge}</span>
          <h2 ref={headRef} tabIndex={-1} id="demo-title" className="demo__title">{m.name[lang]}</h2>
          <button type="button" className="btn btn--sm demo__reset" onClick={() => setRun((r) => r + 1)}><Icon name="reset" size={16} /> {t.demo.reset}</button>
        </header>
        <p className="demo__tag muted">{m.tagline[lang]}</p>
        <BranchStrip id={current} />
        <View key={`${current}-${run}`} />
      </section>
    </div>
  );
}
