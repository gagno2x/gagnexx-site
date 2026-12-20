import { useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { commands, type Command } from "../data/commands";
import { moduleById, modules, type ModuleId } from "../data/modules";
import { site } from "../data/site";
import { useLang } from "../i18n/useLang";
import type { Lang } from "../i18n/types";
import { Layout } from "../components/Layout";
import { Icon } from "../components/Icon";
import { CopyButton } from "../components/CopyButton";

const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[/·_-]+/g, " ").replace(/\s+/g, " ").trim();

/** Text a command is found by in the chosen language: name, subcommands, description, module and related words. */
function haystack(c: Command, lang: Lang) {
  return norm([c.name, c.desc[lang], moduleById[c.module].name[lang], c.keys?.[lang] ?? "", c.example ?? ""].join(" "));
}

export function Commands() {
  const { t, lang, to } = useLang();
  const k = t.commands;
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const mod = params.get("module");
  const active: ModuleId | null = mod && mod in moduleById ? (mod as ModuleId) : null;
  const input = useRef<HTMLInputElement>(null);

  const update = (next: { q?: string; module?: ModuleId | null }) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      if (next.q !== undefined) { if (next.q) n.set("q", next.q); else n.delete("q"); }
      if (next.module !== undefined) { if (next.module) n.set("module", next.module); else n.delete("module"); }
      return n;
    }, { replace: true, preventScrollReset: true });

  const index = useMemo(() => commands.map((c) => ({ c, text: haystack(c, lang) })), [lang]);
  const words = norm(q).split(" ").filter(Boolean);
  const found = index.filter(({ c, text }) => (!active || c.module === active) && words.every((w) => text.includes(w))).map((x) => x.c);
  const counts = useMemo(() => Object.fromEntries(modules.map((m) => [m.id, commands.filter((c) => c.module === m.id).length])), []);
  const groups = modules.map((m) => ({ m, items: found.filter((c) => c.module === m.id) })).filter((g) => g.items.length);

  return (
    <Layout page="commands">
      <div className="wrap page">
        <header className="page__head">
          <h1>{k.title}</h1>
          <p className="lead">{k.lead(commands.length, site.commandCount)}</p>
        </header>

        <div className="cmds">
          <aside className="cmds__filter" aria-label={k.filter}>
            <p className="label">{k.filter}</p>
            <ul role="list">
              <li><button type="button" className="filt" aria-pressed={!active} onClick={() => update({ module: null })}><span className="lamp" />{k.all}<span className="filt__n">{commands.length}</span></button></li>
              {modules.map((m) => (
                <li key={m.id}>
                  <button type="button" className="filt" aria-pressed={active === m.id} onClick={() => update({ module: active === m.id ? null : m.id })}>
                    <span className="lamp" />{m.name[lang]}<span className="filt__n">{counts[m.id]}</span>
                  </button>
                </li>
              ))}
            </ul>
          </aside>

          <div className="cmds__main">
            <div className="search" role="search">
              <label htmlFor="cmd-q" className="sr-only">{k.search}</label>
              <Icon name="search" className="search__icon" />
              <input ref={input} id="cmd-q" type="search" className="input search__input" placeholder={k.searchPlaceholder} value={q} autoComplete="off" spellCheck={false}
                onChange={(e) => update({ q: e.target.value })} aria-describedby="cmd-count" />
            </div>
            <p id="cmd-count" className="small muted cmds__count" role="status" aria-live="polite">
              {k.results(found.length)}{active ? `: ${moduleById[active].name[lang]}` : ""}
            </p>

            {found.length === 0 ? (
              <div className="empty panel">
                <p><strong>{k.empty}</strong></p>
                <p className="muted">{k.emptyHint}</p>
                <button type="button" className="btn btn--sm" onClick={() => { update({ q: "", module: null }); input.current?.focus(); }}>{k.reset}</button>
              </div>
            ) : (
              groups.map(({ m, items }) => (
                <section key={m.id} className="cgroup" aria-labelledby={`cg-${m.id}`}>
                  <h2 id={`cg-${m.id}`} className="cgroup__title"><Icon name={m.icon} size={20} /> {m.name[lang]}</h2>
                  <ul className="clist">
                    {items.map((c) => <CommandRow key={c.id} c={c} lang={lang} />)}
                  </ul>
                </section>
              ))
            )}
            <p className="small muted cmds__foot">
              <Link to={to("/docs") + "#perms"}>{t.docs.perms}</Link>
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function CommandRow({ c, lang }: { c: Command; lang: Lang }) {
  const { t } = useLang();
  const k = t.commands;
  const anchor = `cmd-${c.id}`;
  const how = c.kind === "user" ? k.kindUser : c.kind === "message" ? k.kindMessage : null;
  return (
    <li className="crow" id={anchor}>
      <div className="crow__head">
        <h3 className="crow__name">
          {c.kind === "slash" ? <code>{c.name}</code> : <span className="crow__ctx">{c.name}</span>}
        </h3>
        <a className="crow__anchor" href={`#${anchor}`} aria-label={`${k.linkTo} ${c.name}`}><Icon name="link" size={16} /></a>
      </div>
      <p className="crow__desc">{c.desc[lang]}</p>
      {how && <p className="crow__how"><span className="chip">{how}</span></p>}
      <div className="crow__meta">
        {c.example && (
          <div className="example example--row">
            <span className="example__label small muted">{k.example}</span>
            <code className="example__code">{c.example}</code>
            <CopyButton text={c.example} />
          </div>
        )}
        {c.perm && <p className="crow__perm small"><Icon name="lock" size={14} /> {c.perm[lang]}</p>}
      </div>
    </li>
  );
}
