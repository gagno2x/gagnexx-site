import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from "react";
import { HeroNetwork } from "./HeroNetwork";

const HeroSculpture = lazy(() => import("./HeroSculpture"));

/**
 * The hero's right side: the obsidian sculpture with Gagnidze's card standing in front of it.
 * A still render of the same scene paints at once, so the headline and buttons never wait for 3D. On wide screens
 * with motion allowed, the live scene loads after the page is idle and fades in over the still; phones and
 * reduced motion keep the still crop.
 */
export function HeroArt({ children }: { children: ReactNode }) {
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);
  const base = import.meta.env.BASE_URL;

  useEffect(() => {
    const wide = window.matchMedia("(min-width: 960px)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const gl = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } })();
    if (!wide || calm || !gl) return;
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const id = ric ? ric(() => setLive(true), { timeout: 1500 }) : window.setTimeout(() => setLive(true), 600);
    return () => { if (!ric) window.clearTimeout(id); };
  }, []);
  const onReady = useCallback(() => setReady(true), []);

  return (
    <div className="sculpt">
      <div className={`sculpt__stage ${ready ? "is-live" : ""}`} aria-hidden="true">
        <picture className="sculpt__still">
          <source media="(max-width: 959px)" srcSet={`${base}img/hero-obsidian-phone.webp`} type="image/webp" />
          <source srcSet={`${base}img/hero-obsidian.webp`} type="image/webp" />
          <img src={`${base}img/hero-obsidian.png`} alt="" decoding="async" fetchPriority="low" />
        </picture>
        {live && <Suspense fallback={null}><HeroSculpture onReady={onReady} still={false} /></Suspense>}
      </div>
      <HeroNetwork />
      <div className="sculpt__card">{children}</div>
    </div>
  );
}
