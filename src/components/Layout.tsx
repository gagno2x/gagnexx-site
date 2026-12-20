import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { site } from "../data/site";
import { useLang } from "../i18n/useLang";
import { Icon, Mark } from "./Icon";
import { SettingsPanel } from "./SettingsPanel";
import { pageMeta, type PageKey } from "../meta";

export function InviteButton({ size = "md", className = "" }: { size?: "md" | "lg" | "sm"; className?: string }) {
  const { t } = useLang();
  const cls = `btn btn--primary ${size === "lg" ? "btn--lg" : size === "sm" ? "btn--sm" : ""} ${className}`;
  if (!site.inviteUrl) {
    return (
      <span className="invite-off">
        <button type="button" className={cls} aria-disabled="true" aria-describedby="invite-off-hint">
          <Icon name="discord" /> {t.invite.unavailable}
        </button>
        <span id="invite-off-hint" className="small muted">{t.invite.unavailableHint}</span>
      </span>
    );
  }
  return (
    <a className={cls} href={site.inviteUrl} target="_blank" rel="noopener noreferrer">
      <Icon name="discord" /> {t.invite.add}
    </a>
  );
}

function LangSwitch() {
  const { lang, t, switchTo } = useLang();
  return (
    <div className="seg" role="group" aria-label={t.lang.label}>
      {(["ru", "en"] as const).map((l) => (
        <Link key={l} to={switchTo(l)} replace preventScrollReset className="seg-link" aria-current={lang === l ? "true" : undefined} lang={l} hrefLang={l} aria-label={t.lang[l]}>
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}

export function Layout({ page, children }: { page: PageKey; children: ReactNode }) {
  const { t, to, lang } = useLang();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  const [settings, setSettings] = useState(false);
  const settingsBtn = useRef<HTMLButtonElement>(null);

  // Keep <html lang>, title and description in sync when switching pages or languages without reload.
  useEffect(() => {
    const m = pageMeta(page, lang);
    document.documentElement.lang = lang;
    document.title = m.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", m.desc);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", m.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", m.desc);
    document.querySelector('meta[property="og:locale"]')?.setAttribute("content", lang === "ru" ? "ru_RU" : "en_US");
  }, [page, lang]);

  useEffect(() => { setMenu(false); }, [loc.pathname]);

  // Deep links to anchors work after client navigation too.
  useEffect(() => {
    if (!loc.hash) return;
    const el = document.getElementById(decodeURIComponent(loc.hash.slice(1)));
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
  }, [loc.pathname, loc.hash]);

  const nav = [
    { to: to("/"), label: t.nav.home, end: true },
    { to: to("/commands"), label: t.nav.commands },
    { to: to("/demo"), label: t.nav.demo },
    { to: to("/docs"), label: t.nav.docs },
  ];

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="topbar">
        <div className="wrap topbar__in">
          <Link to={to("/")} className="brand" aria-label="GAGNEXX">
            <Mark size={28} />
            <span className="brand__name">GAGNEXX</span>
          </Link>
          <nav className={`nav ${menu ? "is-open" : ""}`} aria-label={t.nav.main} id="site-nav">
            {nav.map((n) => (
              <NavLink key={n.to} to={n.to} end={n.end} className="nav__link">{n.label}</NavLink>
            ))}
          </nav>
          <div className="topbar__tools">
            <LangSwitch />
            <button ref={settingsBtn} type="button" className="btn btn--icon btn--sm" aria-label={t.settings.open} aria-haspopup="dialog" aria-expanded={settings} onClick={() => setSettings((v) => !v)}>
              <Icon name="settings" />
            </button>
            <button type="button" className="btn btn--icon btn--sm nav-toggle" aria-controls="site-nav" aria-expanded={menu} aria-label={menu ? t.nav.close : t.nav.menu} onClick={() => setMenu((v) => !v)}>
              <Icon name={menu ? "close" : "menu"} />
            </button>
          </div>
        </div>
        {settings && <SettingsPanel onClose={() => { setSettings(false); settingsBtn.current?.focus(); }} />}
      </header>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="footer">
        <div className="wrap footer__in">
          <div className="footer__brand"><Mark size={22} /><span>GAGNEXX</span></div>
          <p className="muted small">{t.footer.free}</p>
          <p className="muted small">{t.footer.version(site.version)}</p>
          <p className="footer__sign" lang="ru">{t.footer.made}</p>
        </div>
      </footer>
    </>
  );
}
