import { lazy, Suspense, useEffect, useId, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { commands } from "../data/commands";
import { moduleById, modules, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "../components/Icon";
import { Graph2D } from "../graph/Graph2D";
import { ModuleDetails } from "./ModuleDetails";
import { CopyButton } from "../components/CopyButton";
import { Sheet } from "../components/Sheet";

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
  const [sheet, setSheet] = useState(false);
  // 3D starts only on an explicit click; the button shows loading while three.js arrives.
  const [start3d, setStart3d] = useState<"idle" | "loading" | "ready">("idle");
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
  // Deep link: /?module=tickets selects that module and shows its card.
  useEffect(() => {
    const v = params.get("module");
    if (isModule(v)) { setSelected(v); document.getElementById(`mod-${v}`)?.scrollIntoView({ block: "center" }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const begin3d = () => {
    setStart3d("loading");
    import("../graph/Scene3D").then(() => setStart3d("ready"), () => { setLost(true); setStart3d("idle"); setView("map2d"); });
  };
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
          <ul className="mcards">
            {found.map((m) => {
              const on = selected === m.id;
              const ex = commands.filter((x) => x.module === m.id && x.example).slice(0, 2);
              return (
                <li key={m.id} id={`mod-${m.id}`} className={`mcard ${on ? "is-selected" : ""}`}>
                  <h3 className="mcard__head"><span className="mrow__icon"><Icon name={m.icon} size={20} /></span><span className="mcard__name">{m.name[lang]}</span></h3>
                  {on && <span className="mcard__mark" aria-hidden="true">✓</span>}
                  <p className="mcard__tag">{m.tagline[lang]}</p>
                  <ul className="mcard__cmds" aria-label={c.commands}>
                    {ex.map((x) => <li key={x.id}><code>{x.example}</code><CopyButton text={x.example!} /></li>)}
                  </ul>
                  <div className="mcard__foot">
                    <span className="small muted">{c.forWhom[m.forWhom]}</span>
                    <button type="button" className="btn btn--sm" aria-haspopup="dialog" aria-pressed={on} onClick={() => { select(m.id); setSheet(true); }}>{t.common.details}</button>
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
            ) : start3d !== "ready" ? (
              <div className="mapview__start">
                <p className="muted">{c.mapHint}</p>
                <button type="button" className="btn btn--primary" aria-busy={start3d === "loading"} onClick={begin3d}><span><Icon name="cube" size={18} /> {c.start3d}</span></button>
              </div>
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
      <Sheet open={sheet && view === "list" && !!selected} onClose={() => setSheet(false)} title={selected ? moduleById[selected].name[lang] : ""}>
        {selected && <ModuleDetails id={selected} headingLevel={2} />}
      </Sheet>
    </div>
  );
}
