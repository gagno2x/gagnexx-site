import { useState } from "react";
import { Link } from "react-router";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import { GiveawayDemo } from "../demos/Giveaway";
import { TicketsDemo } from "../demos/Tickets";
import { FunActionsDemo } from "../demos/Fun";

type Q = "giveaway" | "tickets" | "fun-actions";

/** One action, one bot reaction. Each quick scenario starts at the step where a click shows something. */
export function QuickDemo() {
  const { t, to } = useLang();
  const [cur, setCur] = useState<Q>("giveaway");
  const [run, setRun] = useState(0);
  // Each scenario is offered the way Discord offers a slash command: the command, then what it does.
  const items: { id: Q; cmd: string; label: string }[] = [
    { id: "giveaway", cmd: "/giveaway start", label: t.demo.names.giveaway },
    { id: "tickets", cmd: "/ticket", label: t.demo.names.tickets },
    { id: "fun-actions", cmd: "/hug", label: `${t.demo.groupFun}: ${t.demo.names["fun-actions"]}` },
  ];
  return (
    <div className="quick">
      <div className="quick__side">
        <div className="picker" role="radiogroup" aria-label={t.quick.tabs}>
          {items.map((x) => (
            <button key={x.id} type="button" role="radio" className="picker__row" aria-checked={cur === x.id} onClick={() => setCur(x.id)}>
              <code className="picker__cmd">{x.cmd}</code>
              <span className="picker__label">{x.label}</span>
            </button>
          ))}
        </div>
        <div className="quick__tools">
          <button type="button" className="btn btn--sm btn--text" onClick={() => setRun((r) => r + 1)}><Icon name="reset" size={16} /> {t.common.reset}</button>
          <Link className="btn btn--sm" to={`${to("/demo")}?scenario=${cur}`}>{t.quick.full}</Link>
        </div>
      </div>
      <div className="quick__stage" key={`${cur}-${run}`}>
        {cur === "giveaway" && <GiveawayDemo compact />}
        {cur === "tickets" && <TicketsDemo compact />}
        {cur === "fun-actions" && <FunActionsDemo compact />}
      </div>
    </div>
  );
}
