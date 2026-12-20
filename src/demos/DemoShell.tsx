import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useSearchParams } from "react-router";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { GiveawayDemo } from "./Giveaway";
import { TicketsDemo } from "./Tickets";
import { VoiceDemo } from "./Voice";
import { LevelsDemo } from "./Levels";
import { FunActionsDemo, FunGamesDemo, FunGifsDemo } from "./Fun";
import { SetupDemo } from "./Setup";

export type ScenarioId = "giveaway" | "tickets" | "fun-actions" | "fun-games" | "fun-gifs" | "voice" | "levels" | "setup";
export const SCENARIOS: ScenarioId[] = ["giveaway", "tickets", "fun-actions", "fun-games", "fun-gifs", "voice", "levels", "setup"];
const VIEWS: Record<ScenarioId, () => React.JSX.Element> = {
  giveaway: () => <GiveawayDemo />, tickets: () => <TicketsDemo />, "fun-actions": () => <FunActionsDemo />, "fun-games": FunGamesDemo,
  "fun-gifs": FunGifsDemo, voice: VoiceDemo, levels: LevelsDemo, setup: SetupDemo,
};
/** Old links (?scenario=fun) keep working. */
export function toScenario(v: string | null): ScenarioId {
  if (v === "fun") return "fun-actions";
  return v && (SCENARIOS as string[]).includes(v) ? (v as ScenarioId) : "giveaway";
}

/**
 * Full demo. Wide screens: wrapping tabs. Narrow screens: a select. Reset lives inside the scenario header,
 * so it never squeezes the tabs.
 */
export function DemoShell() {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const current = toScenario(params.get("scenario"));
  const [run, setRun] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const headRef = useRef<HTMLHeadingElement>(null);
  const [focusHead, setFocusHead] = useState(false);

  const choose = (id: ScenarioId, focusTab = false) => {
    setParams((p) => { const n = new URLSearchParams(p); n.set("scenario", id); return n; }, { replace: true, preventScrollReset: true });
    if (focusTab) tabs.current[SCENARIOS.indexOf(id)]?.focus();
  };
  useEffect(() => { if (focusHead) { headRef.current?.focus(); setFocusHead(false); } }, [focusHead, current]);

  const onKey = (e: KeyboardEvent) => {
    const i = SCENARIOS.indexOf(current);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % SCENARIOS.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + SCENARIOS.length) % SCENARIOS.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = SCENARIOS.length - 1;
    if (n < 0) return;
    e.preventDefault();
    choose(SCENARIOS[n]!, true);
  };

  const View = VIEWS[current];
  const name = (id: ScenarioId) => (id.startsWith("fun-") ? `${t.demo.groupFun}: ${t.demo.names[id]}` : t.demo.names[id]);

  return (
    <div className="demo">
      <div className="demo__pick">
        <div className="field demo__select">
          <label htmlFor="demo-select">{t.demo.choose}</label>
          <span className="select-wrap">
            <select id="demo-select" className="select" value={current} onChange={(e) => { choose(e.target.value as ScenarioId); setFocusHead(false); }}>
              {SCENARIOS.map((id) => <option key={id} value={id}>{name(id)}</option>)}
            </select>
          </span>
        </div>
        <div className="demo__tabs" role="tablist" aria-label={t.demo.choose} onKeyDown={onKey}>
          {SCENARIOS.map((id, i) => (
            <button key={id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`demo-tab-${id}`} aria-controls="demo-panel"
              aria-selected={current === id} aria-label={name(id)} tabIndex={current === id ? 0 : -1} className="demo__tab" onClick={() => choose(id)}>
              {id.startsWith("fun-") && <span className="demo__group">{t.demo.groupFun}</span>}{t.demo.names[id]}
            </button>
          ))}
        </div>
      </div>
      <section className="demo__panel panel" role="tabpanel" id="demo-panel" aria-labelledby={`demo-tab-${current}`}>
        <header className="demo__head">
          <span className="badge-demo"><span className="dot" aria-hidden="true" />{t.common.demoBadge}</span>
          <h2 ref={headRef} tabIndex={-1} className="demo__title">{name(current)}</h2>
          <button type="button" className="btn btn--sm demo__reset" onClick={() => setRun((r) => r + 1)}><Icon name="reset" size={16} /> {t.demo.reset}</button>
        </header>
        <View key={`${current}-${run}`} />
      </section>
    </div>
  );
}
