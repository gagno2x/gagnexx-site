import { useState } from "react";
import { Link } from "react-router";
import { modules } from "../data/modules";
import { site } from "../data/site";
import { useLang } from "../i18n/useLang";
import { Banner, DzeAvatar } from "./Brand";
import { Icon } from "./Icon";
import { Sheet } from "./Sheet";
import { InviteButton, useServerInvite } from "./Layout";

/**
 * Gagnidze's own profile card: a cut banner, the DZE avatar, name, bot tag and the Gagnex server.
 * No online status or stats: there is no live source for them on a static site.
 */
export function ProfileCard() {
  const { t } = useLang();
  const p = t.profile;
  const invite = useServerInvite();
  const [open, setOpen] = useState(false);
  return (
    <article className="pcard" aria-label={p.title}>
      <div className="pcard__banner"><Banner /></div>
      <div className="pcard__body">
        <DzeAvatar size={76} label={p.avatarAlt} />
        <div className="pcard__id">
          <h2 className="pcard__name">{site.botName} <span className="tag-bot">{p.bot}</span></h2>
          <p className="pcard__handle mono">{site.botTag}</p>
        </div>
        <p className="pcard__server">
          <Icon name="server" size={16} />
          {invite ? <a href={invite} target="_blank" rel="noopener noreferrer">{p.server(site.serverName)}</a> : <span>{p.server(site.serverName)}</span>}
        </p>
        <button type="button" className="btn btn--sm pcard__open" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <Icon name="user" size={16} /> {p.open}
        </button>
      </div>
      <ProfileSheet open={open} onClose={() => setOpen(false)} invite={invite} />
    </article>
  );
}

function ProfileSheet({ open, onClose, invite }: { open: boolean; onClose: () => void; invite: string | null }) {
  const { t, lang, to } = useLang();
  const p = t.profile;
  const quick = [
    { label: p.quickGiveaway, to: `${to("/demo")}?scenario=giveaway`, icon: "gift" as const },
    { label: p.quickTickets, to: `${to("/demo")}?scenario=tickets`, icon: "ticket" as const },
    { label: p.quickFun, to: `${to("/demo")}?scenario=fun-actions`, icon: "spark" as const },
  ];
  return (
    <Sheet open={open} onClose={onClose} title={p.title}>
      <div className="profile-full">
        <div className="pcard pcard--flat">
          <div className="pcard__banner"><Banner /></div>
          <div className="pcard__body">
            <DzeAvatar size={76} label={p.avatarAlt} />
            <div className="pcard__id">
              <p className="pcard__name">{site.botName} <span className="tag-bot">{p.bot}</span></p>
              <p className="pcard__handle mono">{site.botTag}</p>
            </div>
          </div>
        </div>
        <section>
          <h3 className="label">{p.about}</h3>
          <p>{p.aboutText}</p>
        </section>
        <dl className="facts">
          <div><dt>{p.version}</dt><dd className="mono">{site.version}</dd></div>
          <div><dt>{p.commands}</dt><dd>{site.commandCount}</dd></div>
          <div><dt>{p.modules}</dt><dd>{site.moduleCount}</dd></div>
        </dl>
        <section>
          <h3 className="label">{p.modules}</h3>
          <ul className="chips">{modules.map((m) => <li key={m.id} className="chip">{m.name[lang]}</li>)}</ul>
        </section>
        <section>
          <h3 className="label">{p.quick}</h3>
          <div className="quick-actions">
            {quick.map((q) => (
              <Link key={q.to} to={q.to} className="btn" onClick={onClose}><Icon name={q.icon} size={18} /> {q.label}</Link>
            ))}
          </div>
        </section>
        <div className="row-actions">
          <InviteButton />
          {invite && <a className="btn" href={invite} target="_blank" rel="noopener noreferrer"><Icon name="server" size={18} /> {p.joinServer(site.serverName)}</a>}
          {site.botProfileUrl && <a className="btn btn--quiet" href={site.botProfileUrl} target="_blank" rel="noopener noreferrer">{p.discord} <Icon name="external" size={16} /></a>}
        </div>
      </div>
    </Sheet>
  );
}
