import { edges, moduleById, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon, Mark } from "../components/Icon";
import { layout } from "./layout";

const SPREAD = 39; // % of the stage from centre to the outer ring
const px = (x: number) => 50 + x * SPREAD;
const py = (y: number) => 50 - y * SPREAD;

/** Static, fully interactive 2D graph. Same nodes, links, selection and zoom as the 3D scene. */
export function Graph2D({ visible, selected, onSelect }: { visible: ModuleId[]; selected: ModuleId | null; onSelect: (id: ModuleId | null) => void }) {
  const { lang, t } = useLang();
  const set = new Set(visible);
  const near = selected ? new Set<ModuleId>([selected, ...edges.flatMap((e) => (e.from === selected ? [e.to] : e.to === selected ? [e.from] : []))]) : null;
  const sel = selected ? layout[selected] : null;
  // "Camera": zoom so the selected node lands left of the card (wide) or above it (phone).
  // With transform scale(Z) translate(t), a point at offset o ends up at 50% + Z·(o + t).
  const Z = 1.25;
  const zoomVars = sel ? {
    "--tx-wide": `${((30 - 50) / Z - sel.x * SPREAD).toFixed(2)}%`,
    "--ty-wide": `${(sel.y * SPREAD).toFixed(2)}%`,
    "--tx-narrow": `${(-sel.x * SPREAD).toFixed(2)}%`,
    "--ty-narrow": `${((26 - 50) / Z + sel.y * SPREAD).toFixed(2)}%`,
  } as React.CSSProperties : undefined;

  return (
    <div className="g2d" role="group" aria-label={t.graph.label}>
      <div className={`g2d__layer ${sel ? "is-zoomed" : ""}`} style={zoomVars}>
        <svg className="g2d__edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {visible.map((id) => {
            const p = layout[id];
            const on = selected === id;
            return <line key={`hub-${id}`} x1={50} y1={50} x2={px(p.x)} y2={py(p.y)} className={`g2d__hub ${on ? "is-on" : ""}`} vectorEffect="non-scaling-stroke" />;
          })}
          {edges.filter((e) => set.has(e.from) && set.has(e.to)).map((e) => {
            const a = layout[e.from], b = layout[e.to];
            const on = selected === e.from || selected === e.to;
            return <line key={`${e.from}-${e.to}`} x1={px(a.x)} y1={py(a.y)} x2={px(b.x)} y2={py(b.y)} className={`g2d__edge g2d__edge--${e.kind} ${on ? "is-on" : selected ? "is-dim" : ""}`} vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        <div className="g2d__center" style={{ left: "50%", top: "50%" }} aria-hidden="true"><Mark size={46} /></div>
        {visible.map((id) => {
          const p = layout[id];
          const m = moduleById[id];
          const on = selected === id;
          return (
            <button key={id} type="button" className={`plate ${on ? "is-on" : ""} ${near && !near.has(id) ? "is-dim" : ""} ${p.ring ? "plate--outer" : ""}`} style={{ left: `${px(p.x)}%`, top: `${py(p.y)}%` }}
              aria-pressed={on} onClick={() => onSelect(on ? null : id)}>
              <Icon name={m.icon} size={18} />
              <span>{m.short[lang]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
