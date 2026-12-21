import { useEffect, useRef, useState } from "react";
import { invitePermissions, site } from "../data/site";
import { useBackdropFocus } from "../components/Backdrop";
import { useLang } from "../i18n/useLang";
import { InviteButton, Layout, useServerInvite } from "../components/Layout";
import { CopyButton } from "../components/CopyButton";
import { Icon } from "../components/Icon";

const RUN = `cp .env.example .env        # DISCORD_TOKEN, DISCORD_CLIENT_ID, POSTGRES_PASSWORD
docker compose up -d --build
docker compose run --rm bot node dist/deploy-commands.js --global
docker compose logs -f bot`;

export function Docs() {
  const { t, lang } = useLang();
  const d = t.docs;
  const invite = useServerInvite();
  const toc = [["quick", d.quick], ["perms", d.perms], ["setup", d.setup], ["selfhost", d.selfhost], ["release", d.release], ["faq", d.faq], ["links", d.links]] as const;
  const [cur, setCur] = useState<string>("quick");
  const setFocus = useBackdropFocus();
  const tocRef = useRef<HTMLElement>(null);
  // The section nearest the top of the viewport is "current"; the TOC and the backdrop band follow it.
  useEffect(() => {
    const ids = toc.map(([id]) => id);
    const pick = () => {
      let best = ids[0]!;
      for (const id of ids) { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.3) best = id; }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) best = ids[ids.length - 1]!;
      setCur(best);
      const a = tocRef.current?.querySelector<HTMLElement>(`a[href="#${best}"]`);
      const r = a?.getBoundingClientRect();
      setFocus(r && r.width ? r.top + r.height / 2 : null);
    };
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pick); };
    pick();
    window.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", on); window.removeEventListener("resize", on); setFocus(null); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setFocus]);
  const links: { label: string; url: string | null }[] = [
    { label: d.server(site.serverName), url: invite },
    { label: d.profile, url: site.botProfileUrl },
    { label: d.privacy, url: site.privacyUrl },
    { label: d.terms, url: site.termsUrl },
    { label: d.support, url: site.supportUrl },
    { label: d.repo, url: site.repoUrl },
  ];

  return (
    <Layout page="docs">
      <div className="wrap page docs">
        <header className="page__head"><h1>{d.title}</h1></header>
        <div className="docs__grid">
          <nav className="docs__toc" aria-label={d.toc} ref={tocRef}>
            <p className="label">{d.toc}</p>
            <ul className="spine">{toc.map(([id, label], i) => {
              const at = toc.findIndex(([x]) => x === cur);
              return <li key={id} className={i < at ? "is-past" : i === at ? "is-now" : ""}><a href={`#${id}`} aria-current={id === cur ? "location" : undefined}>{label}</a></li>;
            })}</ul>
          </nav>
          <div className="docs__body">
            <section id="quick" aria-labelledby="h-quick">
              <h2 id="h-quick">{d.quick}</h2>
              <ol className="docs__steps">{d.quickSteps.map((s) => <li key={s}>{s}</li>)}</ol>
              <div><InviteButton /></div>
            </section>
            <section id="perms" aria-labelledby="h-perms">
              <h2 id="h-perms">{d.perms}</h2>
              <p className="muted">{d.permsLead}</p>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th scope="col">{d.permCol}</th><th scope="col">{d.whyCol}</th></tr></thead>
                  <tbody>{invitePermissions.map((p) => <tr key={p.en}><td>{p[lang]}</td><td className="muted">{p.why[lang]}</td></tr>)}</tbody>
                </table>
              </div>
              <p className="note"><Icon name="roles" size={18} /> {d.roleOrder}</p>
            </section>
            <section id="setup" aria-labelledby="h-setup">
              <h2 id="h-setup">{d.setup}</h2>
              <dl className="deflist">{d.setupItems.map(([k, v]) => <div key={k}><dt><code className="cmd">{k}</code></dt><dd>{v}</dd></div>)}</dl>
            </section>
            <section id="selfhost" aria-labelledby="h-selfhost">
              <h2 id="h-selfhost">{d.selfhost}</h2>
              <p>{d.selfhostLead}</p>
              <ul className="docs__list">{d.selfhostItems.map((s) => <li key={s}>{s}</li>)}</ul>
              <div className="codeblock">
                <div className="codeblock__bar"><span className="small muted">{d.run}</span><CopyButton text={RUN} withLabel /></div>
                <pre><code>{RUN}</code></pre>
              </div>
            </section>
            <section id="release" aria-labelledby="h-release">
              <h2 id="h-release">{d.release}</h2>
              <dl className="deflist deflist--status">
                {d.releaseItems.map(([k, v], i) => (
                  <div key={k} className={i === d.releaseItems.length - 1 ? "is-pending" : "is-ok"}>
                    <dt><span className="dot" aria-hidden="true" />{k}</dt><dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <section id="faq" aria-labelledby="h-faq">
              <h2 id="h-faq">{d.faq}</h2>
              <div className="faq">{d.faqItems.map(([q, a]) => <details key={q}><summary>{q}</summary><p className="muted">{a}</p></details>)}</div>
            </section>
            <section id="links" aria-labelledby="h-links">
              <h2 id="h-links">{d.links}</h2>
              <ul className="links">
                {links.map((l) => (
                  <li key={l.label}>
                    {l.url ? <a href={l.url} target="_blank" rel="noopener noreferrer">{l.label} <Icon name="external" size={14} /></a>
                      : <span className="links__off"><span>{l.label}</span><span className="chip">{d.notYet}</span></span>}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </Layout>
  );
}
