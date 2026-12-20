import { useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router";
import { commands, type Audience, type Command } from "../data/commands";
import { moduleById, modules, type ModuleId } from "../data/modules";
import { site } from "../data/site";
import { useLang } from "../i18n/useLang";
import type { Lang } from "../i18n/types";
import { Layout } from "../components/Layout";
import { Icon } from "../components/Icon";
import { CopyButton } from "../components/CopyButton";

const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е").replace(/[/·_-]+/g, " ").replace(/\s+/g, " ").trim();
const haystack = (c: Command, lang: Lang) => norm([c.name, c.desc[lang], moduleById[c.module].name[lang], c.keys?.[lang] ?? "", c.example ?? ""].join(" "));
const ROLES: (Audience | "all")[] = ["all", "member", "staff", "owner"];

export function Commands() {
  const { t, lang, to } = useLang();
  const k = t.commands;
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const mod = params.get("module");
  const active: ModuleId | null = mod && mod in moduleById ? (mod as ModuleId) : null;
  const roleParam = params.get("role");
  const role: Audience | "all" = roleParam === "member" || roleParam === "staff" || roleParam === "owner" ? roleParam : "all";
  const input = useRef<HTMLInputElement>(null);

  const update = (next: { q?: string; module?: ModuleId | null; role?: Audience | "all" }) =>
    setParams((p) => {
      const n = new URLSearchParams(p);
      if (next.q !== undefined) { if (next.q) n.set("q", next.q); else n.delete("q"); }
      if (next.module !== undefined) { if (next.module) n.set("module", next.module); else n.delete("module"); }
      if (next.role !== undefined) { if (next.role !== "all") n.set("role", next.role); else n.delete("role"); }
      return n;
    }, { replace: true, preventScrollReset: true });

  const index = useMemo(() => commands.map((c) => ({ c, text: haystack(c, lang) })), [lang]);
  const words = norm(q).split(" ").filter(Boolean);
  const found = index.filter(({ c, text }) => (!active || c.module === active) && (role === "all" || c.audience === role) && words.every((w) => text.includes(w))).map((x) => x.c);
  const groups = modules.map((m) => ({ m, items: found.filter((c) => c.module === m.id) })).filter((g) => g.items.length);
  const filtered = !!q || !!active || role !== "all";

  return (
    <Layout page="commands">
      <div className="wrap page">
        <header className="page__head">
          <h1>{k.title}</h1>
          <p className="lead">{k.lead(site.commandCount)}</p>
        </header>

        <div className="filters" role="search">
          <div className="search filters__q">
            <label htmlFor="cmd-q" className="sr-only">{k.search}</label>
            <Icon name="search" className="search__icon" />
            <input ref={input} id="cmd-q" type="search" className="input search__input" placeholder={k.placeholder} value={q} autoComplete="off" spellCheck={false}
              onChange={(e) => update({ q: e.target.value })} aria-describedby="cmd-count" />
          </div>
          <div className="field filters__mod">
            <label htmlFor="cmd-mod">{k.module}</label>
            <span className="select-wrap">
              <select id="cmd-mod" className="select" value={active ?? ""} onChange={(e) => update({ module: (e.target.value || null) as ModuleId | null })}>
                <option value="">{k.allModules}</option>
                {modules.map((m) => <option key={m.id} value={m.id}>{m.name[lang]}</option>)}
              </select>
            </span>
          </div>
          <fieldset className="field-group filters__role">
            <legend className="label">{k.role}</legend>
            <div className="seg seg--wrap" role="radiogroup" aria-label={k.role}>
              {ROLES.map((r) => <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => update({ role: r })}>{k.roles[r]}</button>)}
            </div>
          </fieldset>
        </div>
        <div className="filters__status">
          <p id="cmd-count" className="small muted" role="status">{k.results(found.length)}</p>
          {filtered && <button type="button" className="btn btn--sm btn--quiet" onClick={() => { update({ q: "", module: null, role: "all" }); input.current?.focus(); }}><Icon name="reset" size={16} /> {k.reset}</button>}
        </div>

        {found.length === 0 ? (
          <div className="empty panel">
            <p><strong>{k.empty}</strong></p>
            <p className="muted">{k.emptyHint}</p>
            <button type="button" className="btn btn--sm" onClick={() => { update({ q: "", module: null, role: "all" }); input.current?.focus(); }}>{k.reset}</button>
          </div>
        ) : groups.map(({ m, items }) => (
          <section key={m.id} className="cgroup" aria-labelledby={`cg-${m.id}`}>
            <h2 id={`cg-${m.id}`} className="cgroup__title"><Icon name={m.icon} size={20} /> {m.name[lang]} <span className="cgroup__n">{items.length}</span></h2>
            <ul className="clist">{items.map((c) => <CommandRow key={c.id} c={c} lang={lang} />)}</ul>
          </section>
        ))}
        <p className="small muted"><Link to={to("/docs") + "#perms"}>{k.perms}</Link></p>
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
        <h3 className="crow__name">{c.kind === "slash" ? <code>{c.name}</code> : <span className="crow__ctx">{c.name}</span>}</h3>
        <span className={`aud aud--${c.audience}`}>{k.roles[c.audience]}</span>
        <a className="crow__anchor" href={`#${anchor}`} aria-label={`${k.linkTo} ${c.name}`}><Icon name="link" size={16} /></a>
      </div>
      <p className="crow__desc">{c.desc[lang]}</p>
      {how && <p className="crow__how"><span className="chip">{how}</span></p>}
      {(c.example || c.perm) && (
        <div className="crow__meta">
          {c.example && (
            <div className="example">
              <span className="example__label">{k.example}</span>
              <code className="example__code">{c.example}</code>
              <CopyButton text={c.example} />
            </div>
          )}
          {c.perm && <p className="crow__perm small"><Icon name="lock" size={14} /> {c.perm[lang]}</p>}
        </div>
      )}
    </li>
  );
}
