import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { commands } from "../data/commands";
import { moduleById, type ModuleId } from "../data/modules";
import { DEMO_FOR, groupOf, groups, type GroupId } from "../data/groups";
import { useLang } from "../i18n/useLang";
import { useTheme } from "../theme/ThemeProvider";
import { CopyButton } from "../components/CopyButton";
import { Icon } from "../components/Icon";

const MapScene = lazy(() => import("./MapScene"));
const isModule = (v: string | null): v is ModuleId => !!v && v in moduleById;

export const MAP_TX = {
  ru: { hint: "Нажми на группу, чтобы раскрыть её модули. Нажми ещё раз, чтобы свернуть.", pick: "Выбери модуль на ветке, и здесь появится, что он делает и какие у него команды.",
    why: "Зачем нужен", cmds: "Команды", all: (n: number) => `Посмотреть команды (${n})`, demo: "Попробовать", close: "Закрыть", expanded: "раскрыто", collapsed: "свёрнуто",
    scene: "Объёмная карта модулей", tree: "Модули по группам", count: (n: number) => `${n} ${n === 1 ? "модуль" : n < 5 ? "модуля" : "модулей"}` },
  en: { hint: "Tap a group to open its modules. Tap it again to fold them back.", pick: "Pick a module on a branch to see what it does and its commands here.",
    why: "What it's for", cmds: "Commands", all: (n: number) => `View commands (${n})`, demo: "Try it", close: "Close", expanded: "expanded", collapsed: "collapsed",
    scene: "3D module map", tree: "Modules by group", count: (n: number) => `${n} module${n === 1 ? "" : "s"}` },
};

function webglOk() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

/** What a module does, 3–5 real commands to copy, and where to go next. Same block in the 3D panel and the tree. */
export function ModulePanel({ id, onClose, headingId }: { id: ModuleId; onClose?: () => void; headingId?: string }) {
  const { lang, to } = useLang();
  const x = MAP_TX[lang];
  const m = moduleById[id];
  const all = commands.filter((c) => c.module === id);
  const shown = all.filter((c) => c.example).slice(0, 5);
  const demo = DEMO_FOR[id];
  return (
    <div className="mpanel">
      <div className="mpanel__head">
        <h3 id={headingId} className="mpanel__title" tabIndex={-1}>{m.name[lang]}</h3>
        {onClose && <button type="button" className="btn btn--icon btn--sm btn--quiet" aria-label={x.close} onClick={onClose}><Icon name="close" size={18} /></button>}
      </div>
      <p className="mpanel__tag">{m.tagline[lang]}</p>
      <div><p className="label">{x.why}</p><p>{m.when[lang]}</p></div>
      {shown.length > 0 && (
        <div>
          <p className="label">{x.cmds}</p>
          <ul className="mpanel__cmds">
            {shown.map((c) => (
              <li key={c.id}><code>{c.example}</code><span>{c.desc[lang]}</span><CopyButton text={c.example!} /></li>
            ))}
          </ul>
        </div>
      )}
      <div className="row-actions">
        <Link className="btn btn--sm" to={`${to("/commands")}?module=${id}`}>{x.all(all.length)}</Link>
        {demo && <Link className="btn btn--sm btn--primary" to={`${to("/demo")}?scenario=${demo}`}>{x.demo}</Link>}
      </div>
    </div>
  );
}

/** A branch's job and its modules, shown in the side panel when a group is open and no module is picked yet. */
function GroupPanel({ id, onModule }: { id: GroupId; onModule: (m: ModuleId) => void }) {
  const { lang } = useLang();
  const g = groups.find((x) => x.id === id)!;
  return (
    <div className="mpanel">
      <p className="mpanel__kicker">{g.caption[lang]}</p>
      <h3 className="mpanel__title">{g.name[lang]}</h3>
      <p>{g.task[lang]}</p>
      <ul className="gpanel__list">
        {g.items.map((m) => (
          <li key={m}><button type="button" className="gpanel__item" onClick={() => onModule(m)}>
            <strong>{moduleById[m].name[lang]}</strong><span>{moduleById[m].tagline[lang]}</span>
          </button></li>
        ))}
      </ul>
    </div>
  );
}

/** Compact tree for phones and for browsers without WebGL: the same groups, the same volumetric cards. */
function Tree({ open, selected, onGroup, onModule }: { open: GroupId | null; selected: ModuleId | null; onGroup: (g: GroupId) => void; onModule: (m: ModuleId | null) => void }) {
  const { lang } = useLang();
  const x = MAP_TX[lang];
  return (
    <ul className="mtree" aria-label={x.tree}>
      {groups.map((g) => {
        const isOpen = open === g.id;
        return (
          <li key={g.id} className="mtree__group">
            <button type="button" className="slab slab--group" aria-expanded={isOpen} aria-controls={`mt-${g.id}`} onClick={() => onGroup(g.id)}>
              <span className="slab__name">{g.name[lang]}</span>
              <span className="slab__meta">{g.caption[lang]}, {x.count(g.items.length)}</span>
              <span className="slab__chev" aria-hidden="true" />
            </button>
            <ul id={`mt-${g.id}`} className="mtree__items" hidden={!isOpen}>
              <li className="mtree__task">{g.task[lang]}</li>
              {g.items.map((id) => {
                const on = selected === id;
                return (
                  <li key={id}>
                    <button type="button" className="slab slab--module" aria-expanded={on} data-module={id} onClick={() => onModule(on ? null : id)}>
                      <span className="slab__name">{moduleById[id].name[lang]}</span>
                      <span className="slab__meta">{moduleById[id].tagline[lang]}</span>
                    </button>
                    {on && <div className="mtree__panel"><ModulePanel id={id} /></div>}
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The module map. In the resting state: the DZE emblem in the centre and three group plates around it.
 * A group opens its branch; a module opens its panel. Desktop with WebGL gets a real 3D scene with a fixed calm
 * camera and HTML buttons for every label; phones and browsers without WebGL get the tree.
 */
export function ModuleMap() {
  const { lang } = useLang();
  const x = MAP_TX[lang];
  const { tokens } = useTheme();
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get("module");
  const [open, setOpen] = useState<GroupId | null>(isModule(fromUrl) ? groupOf(fromUrl) : null);
  const [selected, setSelected] = useState<ModuleId | null>(isModule(fromUrl) ? fromUrl : null);
  const [mode, setMode] = useState<"tree" | "3d">("tree");
  const [reduced, setReduced] = useState(false);
  const labels = useRef(new Map<string, HTMLButtonElement>());
  const stage = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  // The 3D map loads only when it comes close to the viewport, so it never competes with the first screen.
  useEffect(() => {
    if (mode !== "3d" || near || !stage.current) return;
    const io = new IntersectionObserver(([e]) => { if (e?.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "400px 0px" });
    io.observe(stage.current);
    return () => io.disconnect();
  }, [mode, near]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 960px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const gl = webglOk();
    const on = () => { setMode(mq.matches && gl ? "3d" : "tree"); setReduced(rm.matches); };
    on();
    mq.addEventListener("change", on); rm.addEventListener("change", on);
    return () => { mq.removeEventListener("change", on); rm.removeEventListener("change", on); };
  }, []);

  const syncUrl = useCallback((m: ModuleId | null) => {
    setParams((p) => { const n = new URLSearchParams(p); if (m) n.set("module", m); else n.delete("module"); return n; }, { replace: true, preventScrollReset: true });
  }, [setParams]);

  // One open group at a time: switching groups can never leave two branches or a half-open one behind.
  const onGroup = useCallback((g: GroupId) => {
    const next = open === g ? null : g;
    setOpen(next);
    if (!selected || groupOf(selected) !== next) { setSelected(null); syncUrl(null); }
  }, [open, selected, syncUrl]);
  const onModule = useCallback((m: ModuleId | null) => { setSelected(m); syncUrl(m); }, [syncUrl]);

  const close = useCallback(() => {
    const was = selected;
    setSelected(null); syncUrl(null);
    if (was) requestAnimationFrame(() => labels.current.get(was)?.focus());
  }, [selected, syncUrl]);

  // Escape closes the module panel and returns focus to the selected plate.
  useEffect(() => {
    if (mode !== "3d" || !selected) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); close(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [mode, selected, close]);

  // Move focus to the panel heading when a module is picked in 3D.
  useEffect(() => { if (mode === "3d" && selected) document.getElementById("mpanel-h")?.focus(); }, [mode, selected]);

  if (mode === "tree") return <div className="map map--tree"><p className="map__hint">{x.hint}</p><Tree open={open} selected={selected} onGroup={onGroup} onModule={onModule} /></div>;

  return (
    <div className="map map--3d">
      <div className="map__stage" role="group" aria-label={x.scene} ref={stage}>
        {near && <Suspense fallback={<div className="map__loading" />}>
          <MapScene open={open} selected={selected} onGroup={onGroup} onModule={onModule} tokens={tokens} reduced={reduced} labels={labels}
            onLost={() => setMode("tree")} lang={lang} />
        </Suspense>}
        <p className="map__hint map__hint--over">{x.hint}</p>
      </div>
      <aside className="map__side" aria-live="polite">
        {selected ? <ModulePanel id={selected} onClose={close} headingId="mpanel-h" />
          : open ? <GroupPanel id={open} onModule={onModule} /> : <p className="map__pick">{x.pick}</p>}
      </aside>
    </div>
  );
}
