import { CopyButton } from "../components/CopyButton";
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
          {/* Three real steps, shown as the command list they are. */}
          <ol className="steps3">
            {t.connect.steps.map((s, i) => (
              <li key={s.t} className="steps3__row">
                <span className="steps3__n">{i + 1}</span>
                <div className="steps3__text">
                  <h3 className={i === 0 ? "steps3__title" : "steps3__title steps3__title--cmd"}>{s.t}</h3>
                  <p>{s.d}</p>
                </div>
                <div className="steps3__act">{i === 0 ? <InviteButton /> : <CopyButton text={s.t} />}</div>
              </li>
            ))}
          </ol>
          <div className="connect__cta">
            {invite && <a className="btn btn--lg" href={invite} target="_blank" rel="noopener noreferrer"><Icon name="server" size={18} /> {t.profile.joinServer(site.serverName)}</a>}
            <Link className="btn btn--lg btn--quiet" to={to("/docs")}>{t.connect.docs}</Link>
          </div>
          <p className="small muted">{t.connect.free}</p>
        </div>
      </section>
    </Layout>
  );
}
