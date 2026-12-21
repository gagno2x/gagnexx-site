import { useState } from "react";
import { Link } from "react-router";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { SCENARIO, scenarioParam } from "../scenarios";
import type { ModuleId } from "../data/modules";

/** Three one-tap scenarios from the same set the graph and the demo page use. */
export function QuickDemo() {
  const { t, to, lang } = useLang();
  const [cur, setCur] = useState<ModuleId>("giveaways");
  const [run, setRun] = useState(0);
  const items: { id: ModuleId; cmd: string; label: string }[] = [
    { id: "giveaways", cmd: "/giveaway start", label: lang === "ru" ? "Розыгрыш" : "Giveaway" },
    { id: "tickets", cmd: "/ticket", label: lang === "ru" ? "Тикеты" : "Tickets" },
    { id: "levels", cmd: "/rank", label: lang === "ru" ? "Уровни" : "Levels" },
  ];
  const Scn = SCENARIO[cur];
  return (
    <div className="quick">
      <div className="quick__side">
        <div className="qpick" role="radiogroup" aria-label={t.quick.tabs}>
          {items.map((x) => (
            <button key={x.id} type="button" role="radio" className="qpick__row" aria-checked={cur === x.id} onClick={() => setCur(x.id)}>
              <code className="qpick__cmd">{x.cmd}</code>
              <span className="qpick__label">{x.label}</span>
            </button>
          ))}
        </div>
        <div className="quick__tools">
          <button type="button" className="btn btn--sm btn--text" onClick={() => setRun((r) => r + 1)}><Icon name="reset" size={16} /> {t.common.reset}</button>
          <Link className="btn btn--sm" to={`${to("/demo")}?scenario=${scenarioParam(cur)}`}>{t.quick.full}</Link>
        </div>
      </div>
      <div className="quick__stage"><Scn key={`${cur}-${run}`} /></div>
    </div>
  );
}
