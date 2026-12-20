import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { commands } from "../data/commands";
import { moduleById } from "../data/modules";
import { site } from "../data/site";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";

const FEATURED = ["ticket-transcript", "giveaway-start", "warn", "rank", "voice-room", "suggest"];
const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

/** The command catalog on the home page: search with "/" to focus, rows with the module as a tag. */
export function CommandCatalog() {
  const { lang, to } = useLang();
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const tx = lang === "ru"
    ? { title: "Каталог команд", lead: "Все команды Gagnidze по модулям.", find: "Найти команду", none: "Такой команды нет. Попробуй «мут», «розыгрыш» или «уровень».", all: `Все команды (${site.commandCount})`, key: "Нажми / чтобы искать" }
    : { title: "Command catalog", lead: "Every Gagnidze command, by module.", find: "Find a command", none: "No such command. Try “mute”, “giveaway” or “level”.", all: `All ${site.commandCount} commands`, key: "Press / to search" };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (e.key === "/" && !(t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable))) { e.preventDefault(); input.current?.focus(); }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  const rows = useMemo(() => {
    const s = norm(q.trim());
    if (!s) return FEATURED.map((id) => commands.find((c) => c.id === id)!).filter(Boolean);
    return commands.filter((c) => norm([c.name, c.desc[lang], moduleById[c.module].name[lang], c.keys?.[lang] ?? ""].join(" ")).includes(s)).slice(0, 6);
  }, [q, lang]);

  return (
    <div className="ccat">
      <div className="ccat__head">
        <div className="section-head ccat__intro"><h2 id="catalog-h">{tx.title}</h2><p className="lead">{tx.lead}</p></div>
        <div className="search ccat__search">
          <label htmlFor="ccat-q" className="sr-only">{tx.find}</label>
          <Icon name="search" className="search__icon" />
          <input ref={input} id="ccat-q" type="search" className="input search__input" placeholder={tx.find} value={q} autoComplete="off" spellCheck={false}
            onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape") setQ(""); }} aria-describedby="ccat-key" />
          <kbd className="ccat__kbd" id="ccat-key" title={tx.key} aria-label={tx.key}>/</kbd>
        </div>
      </div>
      {rows.length === 0 ? <p className="ccat__none" role="status">{tx.none}</p> : (
        <ul className="ccat__list">
          {rows.map((c) => {
            const mod = moduleById[c.module];
            return (
              <li key={c.id}>
                <Link className="ccat__row" to={`${to("/commands")}?module=${c.module}#cmd-${c.id}`}>
                  <span className="ccat__ico" aria-hidden="true"><Icon name={mod.icon} size={20} /></span>
                  <code className="ccat__cmd">{c.name.split(" · ")[0]}</code>
                  <span className="ccat__desc">{c.desc[lang]}</span>
                  <span className="ccat__tag">{mod.name[lang]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      <p><Link className="btn btn--text" to={to("/commands")}>{tx.all} <Icon name="arrow" size={16} /></Link></p>
    </div>
  );
}
