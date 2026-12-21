import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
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

/** Wraps search words in <mark>, ignoring case and ё/е, without touching the original text. */
function Hl({ text, words }: { text: string; words: string[] }): ReactNode {
  if (!words.length) return text;
  const low = text.toLowerCase().replace(/ё/g, "е");
  const marks: [number, number][] = [];
  for (const w of words) { let i = low.indexOf(w); while (i >= 0 && w) { marks.push([i, i + w.length]); i = low.indexOf(w, i + w.length); } }
  if (!marks.length) return text;
  marks.sort((a, b) => a[0] - b[0]);
  const out: ReactNode[] = []; let at = 0;
  marks.forEach(([a, b], k) => { if (a < at) return; if (a > at) out.push(text.slice(at, a)); out.push(<mark key={k}>{text.slice(a, b)}</mark>); at = b; });
  if (at < text.length) out.push(text.slice(at));
  return out;
}

/** A thin trail from the module's node in the rail to the selected command row, redrawn on scroll and resize. */
function Trail({ host, from, to, dep }: { host: React.RefObject<HTMLDivElement | null>; from: string | null; to: string | null; dep: unknown }) {
  const [d, setD] = useState<string | null>(null);
  const calc = useCallback(() => {
    const h = host.current;
    const a = from ? h?.querySelector<HTMLElement>(`[data-rail="${from}"] .rail__dot`) : null;
    const b = to ? document.getElementById(`cmd-${to}`) : null;
    if (!h || !a || !b || getComputedStyle(a).display === "none") { setD(null); return; }
    const hr = h.getBoundingClientRect(), ar = a.getBoundingClientRect(), br = b.getBoundingClientRect();
    const x1 = ar.right - hr.left, y1 = ar.top + ar.height / 2 - hr.top;
    const x2 = br.left - hr.left, y2 = br.top + 26 - hr.top;
    const mx = (x1 + x2) / 2;
    setD(`M${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`);
  }, [host, from, to]);
  useLayoutEffect(() => {
    calc();
    // Fonts and the sticky rail can still move things after the first paint; measure again shortly after.
    const r = requestAnimationFrame(calc), t = setTimeout(calc, 250);
    const ro = new ResizeObserver(() => calc());
    if (host.current) ro.observe(host.current);
    return () => { cancelAnimationFrame(r); clearTimeout(t); ro.disconnect(); };
  }, [calc, dep, host]);
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(calc); };
    window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, [calc]);
  if (!d) return null;
  return <svg className="trail" aria-hidden="true"><path d={d} /><circle r="3.5" className="trail__end" cx={d.split(" ").slice(-2)[0]} cy={d.split(" ").slice(-1)[0]} /></svg>;
}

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
  const host = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<string | null>(null);
  // Search selects the first matching command; a press on a row selects that one.
  const shown = groups.flatMap(({ m, items }) => intentGroups(m.id, items, lang).flatMap((g) => g.items));
  const sel = (picked && found.some((c) => c.id === picked) ? picked : words.length ? shown[0]?.id : null) ?? null;
  const selMod = sel ? commands.find((c) => c.id === sel)!.module : active;
  const counts = new Map(modules.map((m) => [m.id, found.filter((c) => c.module === m.id).length]));
  useEffect(() => { if (q) setPicked(null); }, [q]);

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

        <div className="cmdgrid" ref={host}>
          <nav className="rail" aria-label={k.module}>
            <ul>
              {modules.map((m) => {
                const n = counts.get(m.id) ?? 0;
                return (
                  <li key={m.id} data-rail={m.id} className={`${selMod === m.id ? "is-on" : ""} ${n === 0 ? "is-empty" : ""} ${words.length && n ? "is-match" : ""}`}>
                    <button type="button" className="rail__btn" aria-pressed={active === m.id} onClick={() => update({ module: active === m.id ? null : m.id })}>
                      <span className="rail__dot" aria-hidden="true" /><span className="rail__name">{m.short[lang]}</span><span className="rail__n">{n}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
          <Trail host={host} from={selMod ?? null} to={sel} dep={`${sel}-${found.length}-${lang}`} />
          <div className="cmdlist">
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
                <ul className="clist">{g.items.map((c) => <CommandRow key={c.id} c={c} lang={lang} words={words} on={sel === c.id} onPick={() => setPicked(c.id)} />)}</ul>
              </div>
            ))}
          </section>
        ))}
          </div>
        </div>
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
function CommandRow({ c, lang, words, on, onPick }: { c: Command; lang: Lang; words: string[]; on: boolean; onPick: () => void }) {
  const { t } = useLang();
  const k = t.commands;
  const x = Q[lang];
  const anchor = `cmd-${c.id}`;
  const params = paramsOf(c.example);
  const how = c.kind === "user" ? x.user : c.kind === "message" ? x.message : null;
  return (
    <li className={`crow ${on ? "is-on" : ""}`} id={anchor} onClick={onPick} onFocusCapture={onPick}>
      <div className="crow__head">
        <h4 className="crow__name">{c.kind === "slash" ? <code><Hl text={c.name} words={words} /></code> : <span className="crow__ctx"><Hl text={c.name} words={words} /></span>}</h4>
        <a className="crow__anchor" href={`#${anchor}`} aria-label={`${k.linkTo} ${c.name}`}><Icon name="link" size={16} /></a>
      </div>
      <dl className="crow__qa">
        <div><dt>{x.what}</dt><dd><Hl text={c.desc[lang]} words={words} /></dd></div>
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
