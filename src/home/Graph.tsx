import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react";
import { groups, type GroupId } from "../data/groups";
import { links, type LinkId } from "../data/links";
import { moduleById, modules, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { BotAvatar } from "../components/Brand";
import { useBus } from "../demos/bus";
import { CENTER, H, HUB, NODE, W, curve, farDots, leaves } from "./graphLayout";
import { ModuleCard, topCommands } from "./ModuleCard";

const DOCK = 360;
/** The second link of an opposite pair (setup → tickets after tickets → setup) bends the other way. */
const FLIP = new Set(links.filter((l, i) => links.findIndex((x) => x.from === l.to && x.to === l.from) > -1 && links.findIndex((x) => x.from === l.to && x.to === l.from) < i).map((l) => l.id));
const TX = {
  ru: { hint: "Наведи на модуль — подсветятся связи. Нажми — раскроется ветка. Пустое место можно тянуть.", center: "Вернуть граф на место", graph: "Граф модулей Gagnidze", open: "Открыть", modules: (n: number) => `${n} модулей`, bot: "Gagnidze — центр графа" },
  en: { hint: "Hover a module to light its links. Press to open its branch. Drag empty space to move.", center: "Recentre the graph", graph: "Gagnidze module graph", open: "Open", modules: (n: number) => `${n} modules`, bot: "Gagnidze, centre of the graph" },
};

type Focus = { kind: "module"; id: ModuleId } | { kind: "group"; id: GroupId } | null;

/**
 * Desktop graph in the spirit of Obsidian's graph view: three depth planes (far dots, the module network, and the
 * open branch with its command leaves). Hover or focus lights the nearest links; a press opens the branch and the
 * card; a second press closes it. The card is docked, so it stays put while the selection changes.
 */
export function Graph({ initial }: { initial?: ModuleId | null }) {
  const { lang } = useLang();
  const x = TX[lang];
  const bus = useBus();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 900, h: 600 });
  const [open, setOpen] = useState<Focus>(initial ? { kind: "module", id: initial } : null);
  const [hover, setHover] = useState<Focus>(null);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const quiet = useRef(0);
  const [drag, setDrag] = useState(false);
  const [visible, setVisible] = useState(true);
  const start = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const far = useMemo(() => farDots(), []);
  const nodeBtn = useRef<Record<string, HTMLButtonElement | null>>({});

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e!.contentRect.width, h: e!.contentRect.height }));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setVisible(e!.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, []);

  const wide = size.w >= 760;
  const dockOpen = !!open && wide;
  // The scale depends only on the workspace, so opening the card never shrinks the graph; it pans instead.
  const base = Math.max(0.72, Math.min(1.2, Math.min(size.w / W, size.h / H) * 0.98));
  const s = base * zoom;
  const ox = (size.w - W * s) / 2, oy = (size.h - H * s) / 2;
  const limit = { x: W * s * 0.6, y: H * s * 0.45 };
  const clampPan = useCallback((p: { x: number; y: number }) => ({ x: Math.max(-limit.x, Math.min(limit.x, p.x)), y: Math.max(-limit.y, Math.min(limit.y, p.y)) }), [limit.x, limit.y]);

  // Frame a set of points in the free part of the workspace (left of the card): zoom out just enough to fit,
  // never below 0.62 of the base scale, and keep the first points (the module and its leaves) fully in view.
  const frame = useCallback((pts: { x: number; y: number }[], must: { x: number; y: number }[]) => {
    const freeW = wide ? size.w - DOCK - 24 : size.w;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const bw = Math.max(...xs) - Math.min(...xs) + 150, bh = Math.max(...ys) - Math.min(...ys) + 120;
    const k = Math.max(0.62, Math.min(1, freeW / (bw * base), size.h / (bh * base)));
    const sc = base * k;
    const oxk = (size.w - W * sc) / 2, oyk = (size.h - H * sc) / 2;
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    let px = freeW / 2 - oxk - cx * sc, py = size.h / 2 - oyk - cy * sc;
    const mx = must.map((p) => oxk + px + p.x * sc), my = must.map((p) => oyk + py + p.y * sc);
    // Command labels hang left and right of their point, so the side padding covers a label's width.
    const pad = 70, side = 120 * sc;
    if (Math.min(...mx) < side) px += side - Math.min(...mx);
    if (Math.max(...mx) > freeW - side) px -= Math.max(...mx) - (freeW - side);
    if (Math.min(...my) < pad) py += pad - Math.min(...my);
    if (Math.max(...my) > size.h - 40) py -= Math.max(...my) - (size.h - 40);
    setZoom(k);
    setPan({ x: px, y: py });
  }, [base, size.w, size.h, wide]);

  const frameModule = useCallback((id: ModuleId) => {
    const own = [NODE[id], ...leaves(id, Math.min(4, topCommands(id, 4).length))];
    const rel = links.filter((l) => l.from === id || l.to === id).map((l) => NODE[l.from === id ? l.to : l.from]);
    frame([...own, ...rel], own);
  }, [frame]);

  // A module opened from the address (?module=levels) is framed as soon as the workspace has a size.
  const framedInitial = useRef(false);
  useEffect(() => {
    if (framedInitial.current || !initial || !size.w) return;
    framedInitial.current = true;
    frameModule(initial);
  }, [initial, size.w, frameModule]);

  const choose = (f: Exclude<Focus, null>) => {
    quiet.current = performance.now() + 500;
    setHover(null);
    if (open && open.kind === f.kind && open.id === f.id) { setOpen(null); setPan({ x: 0, y: 0 }); setZoom(1); return; }
    setOpen(f);
    // Frame the module with its leaves and linked modules, so a lit link is in view next to the card.
    if (f.kind === "module") {
      frameModule(f.id);
    } else {
      const pts = [HUB[f.id], ...groups.find((g) => g.id === f.id)!.items.map((m) => NODE[m])];
      frame(pts, pts);
    }
  };
  const close = useCallback(() => {
    const was = open;
    setOpen(null);
    setPan({ x: 0, y: 0 });
    setZoom(1);
    if (was) requestAnimationFrame(() => nodeBtn.current[was.id]?.focus());
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  // Pan by dragging empty space. Buttons and the dock keep their own clicks.
  const onDown = (e: RPointerEvent) => {
    if ((e.target as HTMLElement).closest("button, a, input, .gw__dock")) return;
    start.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: RPointerEvent) => {
    const st = start.current;
    if (!st) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.moved && Math.hypot(dx, dy) < 4) return;
    st.moved = true;
    setDrag(true);
    setPan(clampPan({ x: st.px + dx, y: st.py + dy }));
  };
  const onUp = () => { start.current = null; setDrag(false); };

  const hov = (f: Focus) => { if (performance.now() < quiet.current) return; setHover(f); };
  // What is lit: the hovered thing wins over the open one, so hover always previews.
  const focus = hover ?? open;
  const related = useMemo(() => {
    const mods = new Set<ModuleId>(), lnk = new Set<LinkId>(), hubs = new Set<GroupId>();
    if (!focus) return { mods, lnk, hubs };
    if (focus.kind === "group") { groups.find((g) => g.id === focus.id)!.items.forEach((m) => mods.add(m)); hubs.add(focus.id); }
    else {
      mods.add(focus.id); hubs.add(NODE[focus.id].group);
      for (const l of links) if (l.from === focus.id || l.to === focus.id) { lnk.add(l.id); mods.add(l.from); mods.add(l.to); }
    }
    return { mods, lnk, hubs };
  }, [focus]);
  const busLit = new Set<LinkId>(open?.kind === "module" && bus.module === open.id ? bus.lit : []);

  const openMod = open?.kind === "module" ? open.id : null;
  const leafCmds = openMod ? topCommands(openMod, 4) : [];
  const leafPos = openMod ? leaves(openMod, leafCmds.length) : [];
  const planeStyle: CSSProperties = { width: W, height: H, transform: `translate3d(${ox + pan.x}px, ${oy + pan.y}px, 0) scale(${s})` };
  const farStyle: CSSProperties = { transform: `translate3d(${pan.x * 0.35}px, ${pan.y * 0.35}px, 0)` };
  const dim = (on: boolean) => (focus && !on ? " is-dim" : "");

  return (
    <div ref={box} className={`gw ${drag ? "is-drag" : ""} ${dockOpen ? "has-dock" : ""} ${visible ? "" : "is-off"}`} role="group" aria-label={x.graph}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <svg className="gw__far" style={farStyle} viewBox={`-150 -100 ${W + 300} ${H + 200}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        {far.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={d.r} />)}
      </svg>

      <div className="gw__plane" style={planeStyle}>
        <svg className="gw__edges" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
          {groups.map((g) => <line key={g.id} className={`e e--hub${dim(related.hubs.has(g.id))}`} x1={CENTER.x} y1={CENTER.y} x2={HUB[g.id].x} y2={HUB[g.id].y} />)}
          {modules.map((m) => { const p = NODE[m.id], h = HUB[p.group]; return <line key={m.id} className={`e e--mod${dim(related.mods.has(m.id))}${openMod === m.id ? " is-open" : ""}`} x1={h.x} y1={h.y} x2={p.x} y2={p.y} />; })}
          {links.map((l) => {
            const c = curve(NODE[l.from], NODE[l.to], 0.18, FLIP.has(l.id));
            const on = related.lnk.has(l.id);
            return <path key={l.id} id={`gl-${l.id}`} className={`e e--link${on ? " is-on" : ""}${busLit.has(l.id) ? " is-lit" : ""}${dim(on)}`} d={c.d}
              data-flash={bus.last === l.id ? bus.flash : undefined} />;
          })}
          {leafPos.map((p, i) => <line key={i} className="e e--leaf" x1={NODE[openMod!].x} y1={NODE[openMod!].y} x2={p.x} y2={p.y} />)}
        </svg>

        {(() => {
          // Labels are placed one by one, each avoiding the ones already placed and the open branch's leaves.
          const placed: { x: number; y: number }[] = [...leafPos];
          return links.filter((l) => related.lnk.has(l.id)).map((l) => {
            const c = curve(NODE[l.from], NODE[l.to], 0.18, FLIP.has(l.id), placed);
            placed.push(c.mid);
            return <span key={l.id} className={`glabel${busLit.has(l.id) ? " is-lit" : ""}`} style={{ left: c.mid.x, top: c.mid.y }}>{l.label[lang]}</span>;
          });
        })()}

        <span className="gcenter" style={{ left: CENTER.x, top: CENTER.y }} title={x.bot}><BotAvatar size={52} /><span className="gcenter__dze">DZE</span></span>

        {groups.map((g) => (
          <button key={g.id} ref={(el) => { nodeBtn.current[g.id] = el; }} type="button" className={`ghub${dim(related.hubs.has(g.id))}${open?.kind === "group" && open.id === g.id ? " is-open" : ""}`}
            style={{ left: HUB[g.id].x, top: HUB[g.id].y }} aria-expanded={open?.kind === "group" && open.id === g.id} aria-controls="gw-dock"
            onClick={() => choose({ kind: "group", id: g.id })} onPointerEnter={() => hov({ kind: "group", id: g.id })} onPointerLeave={() => setHover(null)}
            onFocus={() => setHover({ kind: "group", id: g.id })} onBlur={() => setHover(null)}>
            <span className="ghub__name">{g.name[lang]}</span><span className="ghub__cap">{g.caption[lang]}</span>
          </button>
        ))}

        {modules.map((m) => {
          const p = NODE[m.id];
          const on = openMod === m.id;
          return (
            <button key={m.id} ref={(el) => { nodeBtn.current[m.id] = el; }} type="button" className={`gnode${dim(related.mods.has(m.id))}${on ? " is-open" : ""}${related.mods.has(m.id) && focus ? " is-near" : ""}`}
              style={{ left: p.x, top: p.y }} aria-expanded={on} aria-controls="gw-dock" aria-label={`${m.name[lang]}: ${m.tagline[lang]}`}
              onClick={() => choose({ kind: "module", id: m.id })} onPointerEnter={() => hov({ kind: "module", id: m.id })} onPointerLeave={() => setHover(null)}
              onFocus={() => setHover({ kind: "module", id: m.id })} onBlur={() => setHover(null)}>
              <span className="gnode__dot"><Icon name={m.icon} size={on ? 18 : 15} /></span>
              <span className="gnode__label">{m.short[lang]}</span>
            </button>
          );
        })}

        {leafCmds.map((c, i) => <span key={c.id} className="gleaf" style={{ left: leafPos[i]!.x, top: leafPos[i]!.y, animationDelay: `${i * 40}ms` }}>{c.name.split(" · ")[0]!.split(" ").slice(0, 2).join(" ")}</span>)}
      </div>

      <p className="gw__hint">{x.hint}</p>
      {(pan.x !== 0 || pan.y !== 0 || zoom !== 1) && <button type="button" className="btn btn--sm gw__recentre" onClick={() => { setPan({ x: 0, y: 0 }); setZoom(1); }}><Icon name="target" size={14} /> {x.center}</button>}

      <div id="gw-dock" className={`gw__dock ${open ? "is-open" : ""}`} aria-live="polite">
        {open?.kind === "module" && <ModuleCard key={open.id} id={open.id} onClose={close} onSelect={(m) => choose({ kind: "module", id: m })} />}
        {open?.kind === "group" && (() => {
          const g = groups.find((gr) => gr.id === open.id)!;
          return (
            <article className="mcard" aria-labelledby={`gp-${g.id}`}>
              <header className="mcard__head">
                <div className="mcard__titles"><span className="mcard__group">{g.caption[lang]} · {x.modules(g.items.length)}</span><h3 id={`gp-${g.id}`} className="mcard__name">{g.name[lang]}</h3></div>
                <button type="button" className="btn btn--icon btn--quiet mcard__close" aria-label={lang === "ru" ? "Свернуть" : "Collapse"} onClick={close}><Icon name="close" size={18} /></button>
              </header>
              <div className="mcard__body">
                <p className="mcard__sum">{g.task[lang]}</p>
                <ul className="gp__mods">
                  {g.items.map((m) => (
                    <li key={m}><button type="button" className="linkrow" onClick={() => choose({ kind: "module", id: m })}>
                      <span className="linkrow__path"><Icon name={moduleById[m].icon} size={16} /> {moduleById[m].name[lang]}</span>
                      <span className="linkrow__label">{moduleById[m].tagline[lang]}</span>
                    </button></li>
                  ))}
                </ul>
              </div>
            </article>
          );
        })()}
      </div>
    </div>
  );
}
