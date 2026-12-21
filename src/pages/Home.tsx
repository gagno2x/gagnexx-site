import { CopyButton } from "../components/CopyButton";
import { Link } from "react-router";
import { useLang } from "../i18n/useLang";
import { InviteButton, Layout, useServerInvite } from "../components/Layout";
import { ProfileCard } from "../components/Profile";
import { QuickDemo } from "../home/QuickDemo";
import { CommandCatalog } from "../home/CommandCatalog";
import { Graph } from "../home/Graph";
import { Tree } from "../home/Tree";
import { useSearchParams } from "react-router";
import { moduleById, type ModuleId } from "../data/modules";
import { site } from "../data/site";
import { Icon } from "../components/Icon";

/** Hero with the module graph → command catalog → quick demos → get started (with the bot's profile and banner). */
export function Home() {
  const { t, to } = useLang();
  const invite = useServerInvite();
  const [params] = useSearchParams();
  const q = params.get("module");
  const initial: ModuleId | null = q && q in moduleById ? (q as ModuleId) : null;
  return (
    <Layout page="home">
      <section className="hero">
        <div className="wrap hero__in">
          <div className="hero__copy">
            <h1 className="hero__title">{t.hero.title.split(/(?<=\.) /).map((part) => <span key={part}>{part}</span>)}</h1>
            <div className="hero__aside">
            <p className="hero__sub">{t.hero.sub}</p>
            <p className="lead hero__lead">{t.hero.lead}</p>
            <div className="hero__cta">
              <InviteButton size="lg" />
              <Link className="btn btn--lg btn--demo" to={to("/demo")}><Icon name="play" size={16} /> {t.hero.tryDemo}</Link>
            </div>
            </div>
          </div>
          <div className="hero__graph" id="modules" aria-labelledby="modules-h">
            <h2 id="modules-h" className="sr-only">{t.catalog.title}</h2>
            <div className="only-fine"><Graph initial={initial} /></div>
            <div className="only-touch">
              <p className="hero__treehead"><strong>{t.catalog.title}</strong> <span className="muted small">{t.catalog.lead}</span></p>
              <Tree initial={initial} />
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="catalog" aria-labelledby="catalog-h">
        <div className="wrap"><CommandCatalog /></div>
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


      <section className="section" id="start" aria-labelledby="start-h">
        <div className="wrap">
          <div className="section-head"><h2 id="start-h">{t.connect.title}</h2></div>
          {/* Gagnidze's own profile card (banner + avatar), then the three real steps as the command list they are. */}
          <div className="connect">
          <ProfileCard />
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
            {invite && <a className="btn" href={invite} target="_blank" rel="noopener noreferrer">{t.profile.joinServer(site.serverName)}</a>}
            <Link className="btn btn--text" to={to("/docs")}>{t.connect.docs}</Link>
          </div>
          </div>
          <p className="small muted">{t.connect.free}</p>
        </div>
      </section>
    </Layout>
  );
}
