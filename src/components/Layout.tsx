import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { serverInviteUrl, site } from "../data/site";
import { useLang } from "../i18n/useLang";
import { Icon } from "./Icon";
import { BotAvatar } from "./Brand";
import { Sheet } from "./Sheet";
import { AppearancePanel } from "./AppearancePanel";
import { pageMeta, type PageKey } from "../meta";
import { Backdrop, type BackdropVariant } from "./Backdrop";

export function InviteButton({ size = "md", className = "" }: { size?: "md" | "lg" | "sm"; className?: string }) {
  const { t } = useLang();
  const cls = `btn btn--invite ${size === "lg" ? "btn--lg" : size === "sm" ? "btn--sm" : ""} ${className}`;
  if (!site.inviteUrl) return <button type="button" className={cls} disabled>{t.invite.unavailable}</button>;
  return (
    <a className={cls} href={site.inviteUrl} target="_blank" rel="noopener noreferrer">
      <Icon name="discord" /> {t.invite.add} <Icon name="arrow" size={18} className="btn__arrow" />
    </a>
  );
}

/** Server link while the invite is valid. Prerendered as valid at build time, rechecked in the browser. */
export function useServerInvite() {
  const [url, setUrl] = useState<string | null>(() => serverInviteUrl(Date.parse("2026-12-20T00:00:00Z")));
  useEffect(() => { setUrl(serverInviteUrl()); }, []);
  return url;
}

function LangSwitch() {
  const { lang, t, switchTo } = useLang();
  return (
    <>
    <div className="seg seg--lang" role="group" aria-label={t.lang.label}>
      {(["ru", "en"] as const).map((l) => (
        <Link key={l} to={switchTo(l)} replace preventScrollReset className="seg__link" aria-current={lang === l ? "true" : undefined} lang={l} hrefLang={l} aria-label={t.lang[l]}>
          {l.toUpperCase()}
        </Link>
      ))}
    </div>
    </>
  );
}

export function Layout({ page, children }: { page: PageKey; children: ReactNode }) {
  const { t, to, lang } = useLang();
  const loc = useLocation();
  const [menu, setMenu] = useState(false);
  const [appearance, setAppearance] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);

  // Keep <html lang>, title and descriptions in sync when switching pages or languages without reload.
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

  // The mobile menu closes on Escape and returns focus to its button.
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); menuBtn.current?.focus(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menu]);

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

  const variant: BackdropVariant = page === "home" ? "home" : page === "commands" ? "commands" : page === "demo" ? "demo" : "docs";
  return (
    <>
      <Backdrop variant={variant} />
      <a className="skip" href="#main">{t.skip}</a>
      <header className="topbar">
        <div className="wrap topbar__in">
          <Link to={to("/")} className="brand">
            <BotAvatar size={32} className="brand__avatar" eager />
            <span className="brand__name">{site.botName}</span>
          </Link>
          <nav className={`nav ${menu ? "is-open" : ""}`} aria-label={t.nav.main} id="site-nav">
            {nav.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className="nav__link">{n.label}</NavLink>)}
            {/* On phones the language switch lives in the menu, so the name and buttons keep their room. */}
            <div className="nav__lang"><span className="label">{t.lang.label}</span><LangSwitch /></div>
          </nav>
          <div className="topbar__tools">
            <LangSwitch />
            <button type="button" className="btn btn--icon" aria-label={t.appearance.open} aria-haspopup="dialog" onClick={() => { setMenu(false); setAppearance(true); }}>
              <Icon name="palette" />
            </button>
            <button ref={menuBtn} type="button" className="btn btn--icon nav-toggle" aria-controls="site-nav" aria-expanded={menu} aria-label={menu ? t.nav.close : t.nav.menu} onClick={() => setMenu((v) => !v)}>
              <Icon name={menu ? "close" : "menu"} />
            </button>
          </div>
        </div>
      </header>
      <Sheet open={appearance} onClose={() => setAppearance(false)} title={t.appearance.title}>
        <AppearancePanel />
      </Sheet>
      <main id="main" tabIndex={-1}>{children}</main>
      <footer className="footer">
        <div className="wrap footer__in">
          <span className="footer__brand"><BotAvatar size={22} className="brand__avatar" /> {t.footer.version(site.version)}</span>
          <p className="muted small">{t.footer.free}</p>
          <p className="footer__sign" lang="ru">{t.footer.made}</p>
        </div>
      </footer>
    </>
  );
}
