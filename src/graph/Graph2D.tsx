import { edges, moduleById, modules, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { DzeMark } from "../components/Brand";
import { layout } from "./layout";

const SPREAD = 40; // % of the stage from centre to the outer ring
const px = (x: number) => 50 + x * SPREAD;
const py = (y: number) => 50 - y * SPREAD;

/** Static 2D map of all modules. Same data and selection as the 3D scene; labels are real buttons. */
export function Graph2D({ selected, onSelect }: { selected: ModuleId | null; onSelect: (id: ModuleId) => void }) {
  const { lang, t } = useLang();
  const near = selected ? new Set<ModuleId>([selected, ...edges.flatMap((e) => (e.from === selected ? [e.to] : e.to === selected ? [e.from] : []))]) : null;
  return (
    <div className="g2d" role="group" aria-label={t.catalog.map2d}>
      <svg className="g2d__edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {modules.map((m) => <line key={`hub-${m.id}`} x1={50} y1={50} x2={px(layout[m.id].x)} y2={py(layout[m.id].y)} className={`g2d__hub ${selected === m.id ? "is-on" : ""}`} vectorEffect="non-scaling-stroke" />)}
        {edges.map((e) => {
          const a = layout[e.from], b = layout[e.to];
          const on = selected === e.from || selected === e.to;
          return <line key={`${e.from}-${e.to}`} x1={px(a.x)} y1={py(a.y)} x2={px(b.x)} y2={py(b.y)} className={`g2d__edge g2d__edge--${e.kind} ${on ? "is-on" : selected ? "is-dim" : ""}`} vectorEffect="non-scaling-stroke" />;
        })}
      </svg>
      <span className="g2d__center" aria-hidden="true"><DzeMark size={44} /></span>
      {modules.map((m) => {
        const p = layout[m.id];
        const on = selected === m.id;
        return (
          <button key={m.id} type="button" className={`plate ${on ? "is-on" : ""} ${near && !near.has(m.id) ? "is-dim" : ""}`} style={{ left: `${px(p.x)}%`, top: `${py(p.y)}%` }}
            aria-pressed={on} onClick={() => onSelect(m.id)}>
            <Icon name={moduleById[m.id].icon} size={16} /><span>{m.short[lang]}</span>
          </button>
        );
      })}
    </div>
  );
}
