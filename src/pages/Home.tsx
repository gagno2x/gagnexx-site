import { Link } from "react-router";
import { useLang } from "../i18n/useLang";
import { InviteButton, Layout, useServerInvite } from "../components/Layout";
import { Icon } from "../components/Icon";
import { ProfileCard } from "../components/Profile";
import { QuickDemo } from "../home/QuickDemo";
import { Catalog } from "../home/Catalog";
import { site } from "../data/site";

/** Hero with the bot's profile → quick demos → module catalog → get started. */
export function Home() {
  const { t, to } = useLang();
  const invite = useServerInvite();
  return (
    <Layout page="home">
      <section className="hero">
        <div className="wrap hero__in">
          <div className="hero__copy">
            <h1 className="hero__title">{t.hero.title}</h1>
            <p className="lead">{t.hero.lead}</p>
            <div className="hero__cta">
              <InviteButton size="lg" />
              <Link className="btn btn--lg" to={to("/demo")}><Icon name="play" size={18} /> {t.hero.tryDemo}</Link>
            </div>
          </div>
          <ProfileCard />
        </div>
      </section>

      <section className="section" id="quick" aria-labelledby="quick-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="quick-h">{t.quick.title}</h2>
            <p className="lead">{t.quick.lead}</p>
          </div>
          <QuickDemo />
        </div>
      </section>

      <section className="section" id="modules" aria-labelledby="modules-h">
        <div className="wrap">
          <div className="section-head">
            <h2 id="modules-h">{t.catalog.title}</h2>
            <p className="lead">{t.catalog.lead}</p>
          </div>
          <Catalog />
        </div>
      </section>

      <section className="section" id="start" aria-labelledby="start-h">
        <div className="wrap">
          <div className="section-head"><h2 id="start-h">{t.connect.title}</h2></div>
          <ol className="launch">
            {t.connect.steps.map((s, i) => (
              <li key={s.t}>
                <span className="launch__n" aria-hidden="true">{i + 1}</span>
                <h3>{i === 0 ? s.t : <code className="launch__cmd">{s.t}</code>}</h3>
                <p className="muted">{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="connect__cta">
            <InviteButton size="lg" />
            {invite && <a className="btn btn--lg" href={invite} target="_blank" rel="noopener noreferrer"><Icon name="server" size={18} /> {t.profile.joinServer(site.serverName)}</a>}
            <Link className="btn btn--lg btn--quiet" to={to("/docs")}>{t.connect.docs}</Link>
          </div>
          <p className="small muted">{t.connect.free}</p>
        </div>
      </section>
    </Layout>
  );
}
