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
  const items: { id: Q; label: string; icon: "gift" | "ticket" | "spark" }[] = [
    { id: "giveaway", label: t.demo.names.giveaway, icon: "gift" },
    { id: "tickets", label: t.demo.names.tickets, icon: "ticket" },
    { id: "fun-actions", label: `${t.demo.groupFun}: ${t.demo.names["fun-actions"]}`, icon: "spark" },
  ];
  return (
    <div className="quick">
      <div className="quick__bar">
        <div className="seg seg--wrap" role="radiogroup" aria-label={t.quick.tabs}>
          {items.map((x) => (
            <button key={x.id} type="button" role="radio" aria-checked={cur === x.id} onClick={() => setCur(x.id)}>
              <Icon name={x.icon} size={18} /> {x.label}
            </button>
          ))}
        </div>
        <div className="quick__tools">
          <button type="button" className="btn btn--sm btn--quiet" onClick={() => setRun((r) => r + 1)}><Icon name="reset" size={16} /> {t.common.reset}</button>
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
