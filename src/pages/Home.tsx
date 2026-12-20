import { Link } from "react-router";
import { commands } from "../data/commands";
import { modules } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { InviteButton, Layout } from "../components/Layout";
import { Icon } from "../components/Icon";
import { GraphHero } from "../graph/GraphHero";
import { DemoShell } from "../demos/DemoShell";

export function Home() {
  const { t, lang, to } = useLang();
  const h = t.home;
  return (
    <Layout page="home">
      <section className="hero">
        <div className="wrap hero__in">
          <div className="hero__copy">
            <h1 className="hero__h1">
              <span className="hero__word">GAGNEXX</span>
              <span className="hero__title">{t.hero.title}</span>
            </h1>
            <p className="lead">{t.hero.lead}</p>
            <div className="hero__cta">
              <InviteButton size="lg" />
              <Link className="btn btn--lg" to={to("/demo")}>{t.hero.tryDemo}</Link>
            </div>
            <p className="small muted hero__free">{t.hero.free}</p>
          </div>
          <GraphHero />
        </div>
      </section>

      <section className="section" id="demo">
        <div className="wrap">
          <div className="section-head">
            <h2>{h.demoTitle}</h2>
            <p className="lead">{h.demoLead}</p>
          </div>
          <DemoShell idPrefix="home-demo" />
        </div>
      </section>

      <section className="section" id="modules">
        <div className="wrap">
          <div className="section-head">
            <h2>{h.catalogTitle}</h2>
            <p className="lead">{h.catalogLead}</p>
          </div>
          <ul className="modgrid">
            {modules.map((m) => {
              const n = commands.filter((c) => c.module === m.id).length;
              return (
                <li key={m.id} className={`mod ${m.entry ? "mod--entry" : ""}`} id={`module-${m.id}`}>
                  <div className="mod__head">
                    <span className="mod__icon"><Icon name={m.icon} size={22} /></span>
                    <h3>{m.name[lang]}</h3>
                  </div>
                  <p className="mod__text">{m.summary[lang]}</p>
                  <p className="small muted">{t.forWhom[m.forWhom]}</p>
                  <div className="mod__actions">
                    <Link className="btn btn--sm" to={`${to("/commands")}?module=${m.id}`}>{h.commandsOf(n)}</Link>
                    {m.demo && <Link className="btn btn--sm btn--ghost" to={`${to("/demo")}?scenario=${m.demo}`}>{t.graph.openDemo}</Link>}
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="modgrid__more"><Link className="btn" to={to("/commands")}>{h.allCommands}</Link></p>
        </div>
      </section>

      <section className="section" id="start">
        <div className="wrap">
          <div className="section-head"><h2>{h.launchTitle}</h2></div>
          <ol className="launch">
            {h.launch.map((s, i) => (
              <li key={s.t}>
                <span className="launch__n" aria-hidden="true">{i + 1}</span>
                <h3>{i === 0 ? s.t : <code className="launch__cmd">{s.t}</code>}</h3>
                <p className="muted">{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section cta">
        <div className="wrap cta__in">
          <div>
            <h2>{h.ctaTitle}</h2>
            <p className="lead">{h.ctaLead}</p>
          </div>
          <div className="cta__btns">
            <InviteButton size="lg" />
            <Link className="btn btn--lg btn--ghost" to={to("/docs")}>{h.readDocs}</Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
