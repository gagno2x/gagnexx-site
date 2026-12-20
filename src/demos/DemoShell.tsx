import { useRef, useState, type KeyboardEvent } from "react";
import { useSearchParams } from "react-router";
import type { DemoId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { GiveawayDemo } from "./Giveaway";
import { TicketsDemo } from "./Tickets";
import { VoiceDemo } from "./Voice";
import { LevelsDemo } from "./Levels";
import { FunDemo } from "./Fun";
import { SetupDemo } from "./Setup";

const ORDER: DemoId[] = ["giveaway", "tickets", "voice", "levels", "fun", "setup"];
const VIEWS: Record<DemoId, () => React.JSX.Element> = { giveaway: GiveawayDemo, tickets: TicketsDemo, voice: VoiceDemo, levels: LevelsDemo, fun: FunDemo, setup: SetupDemo };
const isDemo = (v: string | null): v is DemoId => !!v && (ORDER as string[]).includes(v);

export function DemoShell({ syncUrl = false, idPrefix = "demo" }: { syncUrl?: boolean; idPrefix?: string }) {
  const { t } = useLang();
  const [params, setParams] = useSearchParams();
  const fromUrl = params.get("scenario");
  const [local, setLocal] = useState<DemoId>(isDemo(fromUrl) ? fromUrl : "giveaway");
  const current: DemoId = syncUrl && isDemo(fromUrl) ? fromUrl : local;
  const [run, setRun] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const choose = (id: DemoId, focus = false) => {
    setLocal(id);
    if (syncUrl) setParams((p) => { const n = new URLSearchParams(p); n.set("scenario", id); return n; }, { replace: true, preventScrollReset: true });
    if (focus) tabs.current[ORDER.indexOf(id)]?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const i = ORDER.indexOf(current);
    let n = -1;
    if (e.key === "ArrowRight") n = (i + 1) % ORDER.length;
    else if (e.key === "ArrowLeft") n = (i - 1 + ORDER.length) % ORDER.length;
    else if (e.key === "Home") n = 0;
    else if (e.key === "End") n = ORDER.length - 1;
    if (n < 0) return;
    e.preventDefault();
    choose(ORDER[n]!, true);
  };

  const View = VIEWS[current];
  const label = (id: DemoId) => t.demo[id].tab;

  return (
    <div className="demo panel">
      <div className="demo__bar">
        <span className="demo__badge" role="note"><span className="lamp lamp--on" aria-hidden="true" />{t.demo.badge}</span>
        <div className="demo__tabs" role="tablist" aria-label={t.demo.scenarios} onKeyDown={onKey}>
          {ORDER.map((id, i) => (
            <button key={id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" id={`${idPrefix}-tab-${id}`} aria-controls={`${idPrefix}-panel`}
              aria-selected={current === id} tabIndex={current === id ? 0 : -1} className="demo__tab" onClick={() => choose(id)}>
              {label(id)}
            </button>
          ))}
        </div>
        <button type="button" className="btn btn--sm" onClick={() => setRun((r) => r + 1)}><Icon name="reset" size={16} /> {t.demo.reset}</button>
      </div>
      <div className="demo__panel" role="tabpanel" id={`${idPrefix}-panel`} aria-labelledby={`${idPrefix}-tab-${current}`}>
        <View key={`${current}-${run}`} />
      </div>
    </div>
  );
}
