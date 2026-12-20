import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { commands } from "../data/commands";
import { moduleById, modules, type ModuleId } from "../data/modules";
import { site } from "../data/site";
import { useLang } from "../i18n/useLang";
import { CopyButton } from "../components/CopyButton";
import { Sheet } from "../components/Sheet";
import { DzeMark } from "../components/Brand";
import { BotMessage, Invoked, UserMessage } from "../demos/ui";

const isModule = (v: string | null): v is ModuleId => !!v && v in moduleById;
const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

/** The catalog is the Gagnex server itself: modules are channels, grouped the way a real server groups them. */
const GROUPS: { id: string; name: { ru: string; en: string }; items: ModuleId[] }[] = [
  { id: "life", name: { ru: "Жизнь сервера", en: "Server life" }, items: ["giveaways", "fun", "levels", "voice", "suggestions", "confessions", "cards"] },
  { id: "help", name: { ru: "Поддержка", en: "Support" }, items: ["tickets", "roles", "announce", "utility", "core"] },
  { id: "order", name: { ru: "Порядок", en: "Order" }, items: ["moderation", "protection", "setup"] },
];
const SLUG: Record<ModuleId, { ru: string; en: string }> = {
  giveaways: { ru: "розыгрыши", en: "giveaways" }, tickets: { ru: "тикеты", en: "tickets" }, moderation: { ru: "модерация", en: "moderation" },
  voice: { ru: "голосовые", en: "voice-rooms" }, levels: { ru: "уровни", en: "levels" }, fun: { ru: "развлечения", en: "fun" },
  setup: { ru: "настройка", en: "setup" }, core: { ru: "справка", en: "help" }, roles: { ru: "роли", en: "roles" },
  protection: { ru: "защита", en: "protection" }, suggestions: { ru: "идеи", en: "suggestions" }, confessions: { ru: "анонимки", en: "confessions" },
  announce: { ru: "объявления", en: "announcements" }, utility: { ru: "утилиты", en: "utility" }, cards: { ru: "карточки", en: "cards" },
};
const PEOPLE = ["Mariam", "Sandro", "Nika", "Luka", "Ana"];
const DEMO_FOR: Partial<Record<ModuleId, string>> = { giveaways: "giveaway", tickets: "tickets", voice: "voice", levels: "levels", fun: "fun-actions", setup: "setup" };
const TX = {
  ru: { search: "Найти канал или команду", none: "Такого канала нет. Попробуй «мут» или «уровни».", when: "Когда нужен", cmds: "Команды", all: (n: number) => `Все команды (${n})`, demo: "Открыть демо", open: (s: string) => `Открыть канал ${s}` },
  en: { search: "Find a channel or command", none: "No such channel. Try “mute” or “levels”.", when: "When you need it", cmds: "Commands", all: (n: number) => `All commands (${n})`, demo: "Open demo", open: (s: string) => `Open channel ${s}` },
};

/** One module as a channel: someone runs a real command, Gagnidze answers with what the module does. */
function ChannelPane({ id }: { id: ModuleId }) {
  const { lang, to } = useLang();
  const x = TX[lang];
  const m = moduleById[id];
  const cmds = commands.filter((c) => c.module === id);
  const ex = cmds.filter((c) => c.example).slice(0, 3);
  const who = PEOPLE[modules.findIndex((mm) => mm.id === id) % PEOPLE.length]!;
  const demo = DEMO_FOR[id];
  return (
    <section className="chan" aria-labelledby={`chan-${id}`}>
      <header className="chan__head">
        <h3 id={`chan-${id}`} className="chan__name"><span aria-hidden="true">#</span>{SLUG[id][lang]}</h3>
        <p className="chan__topic">{m.tagline[lang]}</p>
      </header>
      <div className="chan__log">
        {ex[0] && <UserMessage name={who} time="21:02"><Invoked who={who} cmd={ex[0].example!} /></UserMessage>}
        <BotMessage time="21:02">
          <div className="answer">
            <p className="answer__title">{m.name[lang]}</p>
            <p>{m.summary[lang]}</p>
            <p className="answer__when"><strong>{x.when}.</strong> {m.when[lang]}</p>
            {ex.length > 0 && (
              <ul className="answer__cmds" aria-label={x.cmds}>
                {ex.map((c) => (
                  <li key={c.id}><code>{c.example}</code><span className="answer__desc">{c.desc[lang]}</span><CopyButton text={c.example!} /></li>
                ))}
              </ul>
            )}
          </div>
        </BotMessage>
      </div>
      <footer className="chan__foot">
        <Link className="btn btn--sm" to={`${to("/commands")}?module=${id}`}>{x.all(cmds.length)}</Link>
        {demo && <Link className="btn btn--sm btn--text" to={`${to("/demo")}?scenario=${demo}`}>{x.demo}</Link>}
      </footer>
    </section>
  );
}

export function Catalog() {
  const { lang } = useLang();
  const x = TX[lang];
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get("module");
  const [selected, setSelected] = useState<ModuleId>(isModule(fromUrl) ? fromUrl : "giveaways");
  const [q, setQ] = useState("");
  const [wide, setWide] = useState(true);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 900px)");
    const on = () => setWide(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    if (isModule(fromUrl)) document.getElementById(`ch-${fromUrl}`)?.scrollIntoView({ block: "center" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const match = useMemo(() => {
    const s = norm(q.trim());
    if (!s) return null;
    return new Set(modules.filter((m) => {
      const hay = norm([m.name.ru, m.name.en, SLUG[m.id].ru, SLUG[m.id].en, m.tagline[lang], m.summary[lang],
        ...commands.filter((c) => c.module === m.id).flatMap((c) => [c.name, c.keys?.ru ?? "", c.keys?.en ?? ""])].join(" "));
      return hay.includes(s);
    }).map((m) => m.id));
  }, [q, lang]);

  const pick = (id: ModuleId) => {
    setSelected(id);
    setParams((p) => { const n = new URLSearchParams(p); n.set("module", id); return n; }, { replace: true, preventScrollReset: true });
    if (!wide) setSheet(true);
  };

  return (
    <div className="server">
      <nav className="server__side" aria-label={site.serverName}>
        <div className="server__title"><DzeMark size={22} /><span>{site.serverName}</span></div>
        <div className="server__search">
          <label className="sr-only" htmlFor="ch-search">{x.search}</label>
          <input id="ch-search" className="input" type="search" placeholder={x.search} value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {match && match.size === 0 && <p className="server__none" role="status">{x.none}</p>}
        {GROUPS.map((g) => {
          const items = g.items.filter((i) => !match || match.has(i));
          if (!items.length) return null;
          return (
            <div key={g.id} className="server__group">
              <p className="server__cat">{g.name[lang]}</p>
              <ul>
                {items.map((i) => {
                  const on = selected === i;
                  return (
                    <li key={i} id={`ch-${i}`}>
                      <button type="button" className="ch" aria-current={on && wide ? "true" : undefined} aria-label={wide ? undefined : x.open(SLUG[i][lang])} onClick={() => pick(i)}>
                        <span className="ch__hash" aria-hidden="true">#</span>
                        <span className="ch__name">{SLUG[i][lang]}</span>
                        <span className="ch__tag">{moduleById[i].tagline[lang]}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>
      {wide && <div className="server__main"><ChannelPane key={selected} id={selected} /></div>}
      <Sheet open={!wide && sheet} onClose={() => setSheet(false)} title={`# ${SLUG[selected][lang]}`}>
        <ChannelPane id={selected} />
      </Sheet>
    </div>
  );
}
