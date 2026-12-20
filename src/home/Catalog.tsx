import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { commands } from "../data/commands";
import { moduleById, modules, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "../components/Icon";
import { Graph2D } from "../graph/Graph2D";
import { ModuleDetails } from "./ModuleDetails";

// three.js loads only after an explicit "Start 3D".
const Scene3D = lazy(() => import("../graph/Scene3D"));
type View = "list" | "map2d" | "map3d";
const isModule = (v: string | null): v is ModuleId => !!v && v in moduleById;
const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

function webglOk() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

/**
 * Module catalog. The list with search is the main view everywhere; wide screens can switch to a 2D map
 * or, after an explicit start, a 3D scene built from the same data. Losing WebGL falls back to 2D and keeps the selection.
 */
export function Catalog() {
  const { t, lang } = useLang();
  const c = t.catalog;
  const { tokens } = useTheme();
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get("module");
  const [selected, setSelected] = useState<ModuleId | null>(isModule(fromUrl) ? fromUrl : null);
  const [q, setQ] = useState("");
  const [view, setView] = useState<View>("list");
  const [wide, setWide] = useState(false);
  const [gl, setGl] = useState<boolean | null>(null);
  const [lost, setLost] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [inView, setInView] = useState(true);
  const [yawStep, setYawStep] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 960px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => { setWide(mq.matches); setReduced(rm.matches); };
    on();
    setGl(webglOk());
    mq.addEventListener("change", on); rm.addEventListener("change", on);
    return () => { mq.removeEventListener("change", on); rm.removeEventListener("change", on); };
  }, []);
  // Narrow screens always get the list.
  useEffect(() => { if (!wide) setView("list"); }, [wide]);
  // Deep link: /?module=tickets opens that module.
  useEffect(() => {
    const v = params.get("module");
    if (isModule(v)) { setSelected(v); document.getElementById(`mod-${v}`)?.scrollIntoView({ block: "center" }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Stop drawing the 3D scene while it is off screen.
  useEffect(() => {
    const el = stage.current;
    if (!el || view !== "map3d") return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, [view]);

  const select = (m: ModuleId | null) => {
    setSelected(m);
    setParams((p) => { const n = new URLSearchParams(p); if (m) n.set("module", m); else n.delete("module"); return n; }, { replace: true, preventScrollReset: true });
  };

  const index = useMemo(() => modules.map((m) => ({
    m, text: norm([m.name[lang], m.summary[lang], m.when[lang], ...commands.filter((x) => x.module === m.id).map((x) => `${x.name} ${x.desc[lang]} ${x.keys?.[lang] ?? ""}`)].join(" ")),
  })), [lang]);
  const words = norm(q).split(/\s+/).filter(Boolean);
  const found = index.filter(({ text }) => words.every((w) => text.includes(w))).map((x) => x.m);
  const can3d = gl === true && !lost;
  const views: { v: View; label: string; icon: "list" | "map" | "cube" }[] = [
    { v: "list", label: c.list, icon: "list" }, { v: "map2d", label: c.map2d, icon: "map" },
    ...(can3d ? [{ v: "map3d" as View, label: c.map3d, icon: "cube" as const }] : []),
  ];

  return (
    <div className="catalog">
      <div className="catalog__bar">
        <div className="search">
          <label htmlFor={`${id}-q`} className="sr-only">{c.search}</label>
          <Icon name="search" className="search__icon" />
          <input id={`${id}-q`} type="search" className="input search__input" placeholder={c.placeholder} value={q} autoComplete="off" spellCheck={false} onChange={(e) => setQ(e.target.value)} />
        </div>
        {wide && (
          <div className="seg" role="radiogroup" aria-label={c.view}>
            {views.map((x) => (
              <button key={x.v} type="button" role="radio" aria-checked={view === x.v} onClick={() => setView(x.v)}>
                <Icon name={x.icon} size={18} /> {x.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="small muted" role="status">{lost ? c.lost3d : c.found(found.length)}</p>

      {view === "list" ? (
        found.length === 0 ? (
          <div className="empty"><p>{c.empty}</p><button type="button" className="btn btn--sm" onClick={() => setQ("")}>{c.clear}</button></div>
        ) : (
          <ul className="mlist">
            {found.map((m) => {
              const open = selected === m.id;
              return (
                <li key={m.id} id={`mod-${m.id}`} className={`mrow ${open ? "is-open" : ""}`}>
                  <h3 className="mrow__h">
                    <button type="button" className="mrow__btn" aria-expanded={open} aria-controls={`mod-panel-${m.id}`} onClick={() => select(open ? null : m.id)}>
                      <span className="mrow__icon"><Icon name={m.icon} size={20} /></span>
                      <span className="mrow__text"><span className="mrow__name">{m.name[lang]}</span><span className="mrow__sub">{c.forWhom[m.forWhom]}</span></span>
                      <Icon name="chevron" className="mrow__chev" size={18} />
                    </button>
                  </h3>
                  <div id={`mod-panel-${m.id}`} className="mrow__panel" hidden={!open}>
                    {open && <ModuleDetails id={m.id} />}
                  </div>
                </li>
              );
            })}
          </ul>
        )
      ) : (
        <div className="mapview">
          <div ref={stage} className="mapview__stage" onKeyDown={(e) => {
            if (view !== "map3d" || e.target !== e.currentTarget) return;
            if (e.key === "ArrowLeft") { setYawStep((y) => y - 0.3); e.preventDefault(); }
            if (e.key === "ArrowRight") { setYawStep((y) => y + 0.3); e.preventDefault(); }
          }} tabIndex={view === "map3d" ? 0 : -1} aria-label={view === "map3d" ? c.sceneLabel : undefined}>
            {view === "map2d" || !can3d ? (
              <Graph2D selected={selected} onSelect={(m) => select(m)} />
            ) : (
              <Suspense fallback={<p className="mapview__loading" role="status">{c.loading3d}</p>}>
                <Scene3D selected={selected} onSelect={(m) => select(m)} onLost={() => { setLost(true); setView("map2d"); }} tokens={tokens} reduced={reduced} active={inView} yawStep={yawStep} />
              </Suspense>
            )}
          </div>
          <aside className="mapview__side panel" aria-live="polite">
            {selected ? (
              <>
                <div className="mapview__head">
                  <span className="mrow__icon"><Icon name={moduleById[selected].icon} size={20} /></span>
                  <div><h3 className="mapview__title">{moduleById[selected].name[lang]}</h3><p className="small muted">{c.forWhom[moduleById[selected].forWhom]}</p></div>
                  <button type="button" className="btn btn--icon btn--quiet" aria-label={t.common.close} onClick={() => select(null)}><Icon name="close" /></button>
                </div>
                <ModuleDetails id={selected} showLinks onSelect={(m) => select(m)} />
              </>
            ) : <p className="muted">{c.mapHint}</p>}
          </aside>
        </div>
      )}
    </div>
  );
}
