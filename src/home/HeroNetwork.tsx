import { useMemo, useState } from "react";
import { Link } from "react-router";
import { commands } from "../data/commands";
import { moduleById, type ModuleId } from "../data/modules";
import { DEMO_FOR } from "../data/groups";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { CopyButton } from "../components/CopyButton";
import { rng } from "../three/obsidian";

/*
 * The hero's module network, drawn over the obsidian plates: three module plates wired to a hub, the chosen one
 * unfolded into a card with its command, what it does and a Try it action, and two branches leading on to the
 * command itself and to the demo. A faint constellation of smaller nodes fills the dark glass around it.
 * Everything is HTML and SVG, so it is crisp at any size and every control is a real button or link.
 */
const TRIO: ModuleId[] = ["giveaways", "tickets", "moderation"];
/** A real command per module, from the command catalog. */
const CMD: Record<string, string> = { giveaways: "/giveaway start", tickets: "/ticket transcript", moderation: "/warn" };
/** Where the two small plates sit, in % of the network box; the chosen module always unfolds on the right. */
const SLOTS = [{ x: 2, y: 4 }, { x: 0, y: 62 }];
const HUB = { x: 31, y: 42 };

function Constellation() {
  // Seeded, so server and browser draw the same stars.
  const { nodes, links } = useMemo(() => {
    const r = rng("dze-stars");
    const zones = [[2, 28, 34, 56], [56, 0, 98, 16], [58, 74, 100, 100], [14, 80, 52, 100], [86, 26, 100, 62], [36, 0, 54, 14], [0, 86, 16, 100]];
    const nodes = zones.flatMap(([x0, y0, x1, y1]) => Array.from({ length: 7 }, () => ({ x: x0! + r() * (x1! - x0!), y: y0! + r() * (y1! - y0!), s: 0.6 + r() * 0.9, d: r() * 4 })));
    const links: [number, number][] = [];
    nodes.forEach((n, i) => {
      const near = nodes.map((m, j) => ({ j, d: Math.hypot(m.x - n.x, m.y - n.y) })).filter((o) => o.j !== i).sort((a, b) => a.d - b.d).slice(0, 2);
      near.forEach((o) => { if (o.d < 22 && !links.some(([a, b]) => (a === o.j && b === i))) links.push([i, o.j]); });
    });
    return { nodes, links };
  }, []);
  return (
    <svg className="net__stars" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {links.map(([a, b], k) => <line key={k} x1={nodes[a]!.x} y1={nodes[a]!.y} x2={nodes[b]!.x} y2={nodes[b]!.y} />)}
      {nodes.map((n, k) => <circle key={k} cx={n.x} cy={n.y} r={n.s * 0.55} style={{ animationDelay: `${n.d}s` }} />)}
    </svg>
  );
}

export function HeroNetwork() {
  const { lang, to } = useLang();
  const [active, setActive] = useState<ModuleId>("tickets");
  const others = TRIO.filter((m) => m !== active);
  const m = moduleById[active];
  const cmd = CMD[active]!;
  const demo = DEMO_FOR[active];
  const count = commands.filter((c) => c.module === active).length;
  const tx = lang === "ru"
    ? { pick: "Модули на первом экране", demo: "Демо", tryIt: "Попробовать", cmds: (n: number) => `${n} ${n === 1 ? "команда" : n < 5 ? "команды" : "команд"}`, cmd: "Команда" }
    : { pick: "Modules on the first screen", demo: "Demo", tryIt: "Try it", cmds: (n: number) => `${n} command${n === 1 ? "" : "s"}`, cmd: "Command" };

  return (
    <div className="net" data-active={active}>
      <Constellation />
      {/* Wires: each small plate to the hub, the hub into the card, the card out to its two branches. */}
      <svg className="net__wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <path className="net__wire" d={`M18 ${SLOTS[0]!.y + 12} C 22 ${SLOTS[0]!.y + 26}, 28 ${HUB.y - 6}, ${HUB.x} ${HUB.y}`} />
        <path className="net__wire" d={`M16 ${SLOTS[1]!.y} C 20 ${SLOTS[1]!.y - 10}, 28 ${HUB.y + 8}, ${HUB.x} ${HUB.y}`} />
        <path className="net__wire net__wire--live" d={`M${HUB.x} ${HUB.y} L 34 ${HUB.y}`} />
        <path className="net__wire net__wire--live" d={`M66 ${HUB.y - 2} C 69 ${HUB.y - 2}, 68 20, 71 20`} />
        <path className="net__wire net__wire--live" d={`M66 ${HUB.y + 4} C 69 ${HUB.y + 4}, 68 56, 71 56`} />
        {[[22, 30], [24, 52], [69, 30], [69, 50], [32.5, 42]].map(([x, y], k) => <circle key={k} className="net__bead" cx={x} cy={y} r={0.7} />)}
      </svg>
      <span className="net__hub" style={{ left: `${HUB.x}%`, top: `${HUB.y}%` }} aria-hidden="true" />
      <span className="net__hub net__hub--sm" style={{ left: "66%", top: `${HUB.y + 1}%` }} aria-hidden="true" />

      <div className="net__plates" role="group" aria-label={tx.pick}>
        {others.map((id, i) => (
          <button key={id} type="button" className="plate plate--sm" style={{ left: `${SLOTS[i]!.x}%`, top: `${SLOTS[i]!.y}%` }} onClick={() => setActive(id)} aria-pressed={false}>
            <Icon name={moduleById[id].icon} size={20} /> {moduleById[id].name[lang]}
          </button>
        ))}
      </div>

      <article className="plate plate--card" key={active} aria-live="polite">
        <h3 className="plate__title"><Icon name={m.icon} size={22} /> {m.name[lang]}</h3>
        <code className="plate__chip">{cmd}</code>
        <p className="plate__text">{m.tagline[lang]}</p>
        <p className="plate__meta">{tx.cmds(count)}</p>
        {demo
          ? <Link className="plate__try" to={`${to("/demo")}?scenario=${demo}`}>{tx.tryIt} <Icon name="arrow" size={16} /></Link>
          : <Link className="plate__try" to={`${to("/commands")}?module=${active}`}>{tx.cmds(count)} <Icon name="arrow" size={16} /></Link>}
      </article>

      <div className="net__branch pill pill--cmd" style={{ top: "13%" }}>
        <span className="pill__prompt" aria-hidden="true">&gt;_</span> <code>{cmd}</code>
        <CopyButton text={cmd} />
      </div>
      <Link className="net__branch pill pill--link" style={{ top: "49%" }} to={`${to("/demo")}${demo ? `?scenario=${demo}` : ""}`}>
        <Icon name="play" size={16} /> {tx.demo}
      </Link>
    </div>
  );
}
