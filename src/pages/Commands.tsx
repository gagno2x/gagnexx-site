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
import { INTENTS, REPLY, paramsOf } from "../data/commandDetails";

const Q = {
  ru: { what: "Что делает", who: "Кто запускает", params: "Что вводить", reply: "Что ответит бот", none: "Ничего, просто команда", user: "ПКМ по участнику → Приложения", message: "ПКМ по сообщению → Приложения", other: "Другое", anyone: "Любой участник" },
  en: { what: "What it does", who: "Who can run it", params: "What to type", reply: "What the bot sends", none: "Nothing, just the command", user: "Right-click a member → Apps", message: "Right-click a message → Apps", other: "Other", anyone: "Any member" },
};
const PARAM: Record<string, { ru: string; en: string }> = { "@member": { ru: "участник (@упоминание)", en: "member (@mention)" }, number: { ru: "число", en: "number" } };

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
            {intentGroups(m.id, items, lang).map((g) => (
              <div key={g.label} className="cintent">
                <h3 className="cintent__title">{g.label}</h3>
                <ul className="clist">{g.items.map((c) => <CommandRow key={c.id} c={c} lang={lang} />)}</ul>
              </div>
            ))}
          </section>
        ))}
        <p className="small muted"><Link to={to("/docs") + "#perms"}>{k.perms}</Link></p>
      </div>
    </Layout>
  );
}

/** Commands of a module grouped by what a person wants to do; anything unlisted falls into "Other". */
function intentGroups(id: ModuleId, items: Command[], lang: Lang) {
  const out: { label: string; items: Command[] }[] = [];
  const used = new Set<string>();
  for (const [label, ids] of INTENTS[id] ?? []) {
    const list = items.filter((c) => ids.includes(c.id));
    list.forEach((c) => used.add(c.id));
    if (list.length) out.push({ label: label[lang], items: list });
  }
  const rest = items.filter((c) => !used.has(c.id));
  if (rest.length) out.push({ label: Q[lang].other, items: rest });
  return out;
}

/** A command card answers four questions: what it does, who can run it, what to type and what comes back. */
function CommandRow({ c, lang }: { c: Command; lang: Lang }) {
  const { t } = useLang();
  const k = t.commands;
  const x = Q[lang];
  const anchor = `cmd-${c.id}`;
  const params = paramsOf(c.example);
  const how = c.kind === "user" ? x.user : c.kind === "message" ? x.message : null;
  return (
    <li className="crow" id={anchor}>
      <div className="crow__head">
        <h4 className="crow__name">{c.kind === "slash" ? <code>{c.name}</code> : <span className="crow__ctx">{c.name}</span>}</h4>
        <a className="crow__anchor" href={`#${anchor}`} aria-label={`${k.linkTo} ${c.name}`}><Icon name="link" size={16} /></a>
      </div>
      <dl className="crow__qa">
        <div><dt>{x.what}</dt><dd>{c.desc[lang]}</dd></div>
        <div><dt>{x.who}</dt><dd><span className={`aud aud--${c.audience}`}>{k.roles[c.audience]}</span>{c.perm && <span className="crow__perm"> {c.perm[lang]}</span>}</dd></div>
        <div><dt>{x.params}</dt><dd>
          {how ? how : params.length ? <span className="crow__params">{params.map((p) => <code key={p} className="cmd">{PARAM[p]?.[lang] ?? p}</code>)}</span> : x.none}
          {c.example && (
            <span className="example">
              <code className="example__code">{c.example}</code>
              <CopyButton text={c.example} />
            </span>
          )}
        </dd></div>
        {REPLY[c.id] && <div><dt>{x.reply}</dt><dd>{REPLY[c.id]![lang]}</dd></div>}
      </dl>
    </li>
  );
}
