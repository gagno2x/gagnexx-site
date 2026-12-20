import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { moduleById, modules, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "../components/Icon";
import { Graph2D } from "./Graph2D";
import { NodeCard } from "./NodeCard";

// The 3D scene and three.js load as a separate chunk, only when 3D is actually shown.
const Scene3D = lazy(() => import("./Scene3D"));

type Support = { webgl: boolean; reduced: boolean; weak: boolean };

function detect(): Support {
  let webgl: boolean;
  try {
    const c = document.createElement("canvas");
    webgl = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { webgl = false; }
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const weak = (nav.deviceMemory !== undefined && nav.deviceMemory < 4) || (navigator.hardwareConcurrency ?? 8) <= 2;
  return { webgl, reduced, weak };
}

const ENTRY = modules.filter((m) => m.entry).map((m) => m.id);
const ALL = modules.map((m) => m.id);
const isModule = (v: string | null): v is ModuleId => !!v && v in moduleById;

export function GraphHero() {
  const { t, lang } = useLang();
  const { tokens } = useTheme();
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get("module");
  const [selected, setSelected] = useState<ModuleId | null>(isModule(fromUrl) ? fromUrl : null);
  const [showAll, setShowAll] = useState(isModule(fromUrl) && !moduleById[fromUrl].entry);
  // Prerendered HTML always shows the 2D graph; the browser decides about 3D after hydration.
  const [support, setSupport] = useState<Support | null>(null);
  const [mode, setMode] = useState<"2d" | "3d">("2d");
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const s = detect();
    setSupport(s);
    const forced = params.get("graph");
    if (forced === "2d" || !s.webgl) setMode("2d");
    else if (forced === "3d") setMode("3d");
    else setMode(s.reduced || s.weak ? "2d" : "3d");
    // Run once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Deep link: /?module=tickets selects a node; keep the address in sync without adding history entries.
  const select = useCallback((id: ModuleId | null) => {
    setSelected(id);
    if (id && !moduleById[id].entry) setShowAll(true);
    setParams((p) => { const n = new URLSearchParams(p); if (id) n.set("module", id); else n.delete("module"); return n; }, { replace: true, preventScrollReset: true });
  }, [setParams]);

  useEffect(() => {
    const v = params.get("module");
    setSelected(isModule(v) ? v : null);
  }, [params]);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") select(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, select]);

  const visible = showAll ? ALL : selected && !ENTRY.includes(selected) ? [...ENTRY, selected] : ENTRY;
  const note = support && mode === "2d" ? (!support.webgl ? t.graph.unavailable3d : support.reduced ? t.graph.reduced : null) : null;

  return (
    <div className="graph">
      <div className="graph__bar">
        <div className="seg" role="group" aria-label={t.graph.modeLabel}>
          <button type="button" aria-pressed={mode === "3d"} disabled={!support?.webgl} onClick={() => setMode("3d")}><span className="lamp" />{t.graph.mode3d}</button>
          <button type="button" aria-pressed={mode === "2d"} onClick={() => setMode("2d")}><span className="lamp" />{t.graph.mode2d}</button>
        </div>
        <button type="button" className="btn btn--sm" aria-pressed={showAll} onClick={() => { setShowAll((v) => !v); }}>
          <span className="lamp" />{showAll ? t.graph.showEntry : t.graph.showAll(ALL.length)}
        </button>
      </div>

      <div ref={stage} className={`graph__stage ${selected ? "has-card" : ""}`}>
        <svg className="stage-grid" aria-hidden="true">
          <defs><pattern id="gx-grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#gx-grid)" />
        </svg>
        {mode === "3d" ? (
          <Suspense fallback={<div className="graph__loading" role="status">{t.graph.loading}</div>}>
            <Scene3D visible={visible} selected={selected} onSelect={select} tokens={tokens} lowPower={!!support?.weak} />
          </Suspense>
        ) : (
          <Graph2D visible={visible} selected={selected} onSelect={select} />
        )}
        {selected && <NodeCard id={selected} onClose={() => select(null)} onSelect={select} />}
      </div>

      <div className="graph__foot">
        <p className="small muted" aria-live="polite">{note ?? (mode === "3d" ? t.graph.hintDrag : t.graph.hint)}</p>
        <p className="graph__legend small muted">
          <span><span className="edge-key edge-key--link" aria-hidden="true" /> {t.graph.legendLink}</span>
          <span><span className="edge-key edge-key--scenario" aria-hidden="true" /> {t.graph.legendScenario}</span>
        </p>
      </div>

      <div className="graph__list">
        <h3 className="label">{t.graph.listTitle}</h3>
        <ul>
          {modules.map((m) => (
            <li key={m.id}>
              <button type="button" className="listnode" aria-pressed={selected === m.id} onClick={() => {
                const next = selected === m.id ? null : m.id;
                select(next);
                if (next) stage.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
              }}>
                <Icon name={m.icon} size={18} /> <span>{m.name[lang]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
