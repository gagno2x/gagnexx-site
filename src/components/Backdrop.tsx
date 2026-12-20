import { useEffect, useRef } from "react";

/**
 * The page background: light moving over black volcanic glass.
 * Flow: three soft colour pools drift slowly and a sheen band sweeps across, like oil-slick iridescence on obsidian.
 * Facets: large fractured planes with silver edges catch the same sweeping light.
 * On pointer devices a faint glow follows the cursor, as if a lamp were held to the glass.
 * Colours, style and strength come from Appearance (CSS variables set by theme.js before first paint).
 * Animation stops for reduced motion and while the tab is hidden.
 */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const vis = () => { el.dataset.paused = document.hidden ? "1" : "0"; };
    document.addEventListener("visibilitychange", vis);
    const fine = window.matchMedia("(pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY;
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty("--mx", `${x}px`); el.style.setProperty("--my", `${y}px`); el.dataset.lamp = "1"; });
    };
    if (fine) window.addEventListener("pointermove", move, { passive: true });
    return () => { document.removeEventListener("visibilitychange", vis); window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div ref={ref} className="bgfx" aria-hidden="true">
      <span className="bgfx__pool bgfx__pool--a" />
      <span className="bgfx__pool bgfx__pool--b" />
      <span className="bgfx__pool bgfx__pool--c" />
      <svg className="bgfx__facets" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
        <path d="M0 0H640L420 360L0 300Z" style={{ fill: "var(--fx1)" }} />
        <path d="M640 0H1180L980 300L420 360Z" style={{ fill: "var(--fx2)" }} />
        <path d="M1180 0H1600V420L980 300Z" style={{ fill: "var(--fx3)" }} />
        <path d="M0 300L420 360L560 720L0 820Z" style={{ fill: "var(--fx3)" }} />
        <path d="M420 360L980 300L1100 660L560 720Z" style={{ fill: "var(--fx1)" }} />
        <path d="M980 300L1600 420V760L1100 660Z" style={{ fill: "var(--fx2)" }} />
        <path d="M0 820L560 720L700 1000H0Z" style={{ fill: "var(--fx2)" }} />
        <path d="M560 720L1100 660L1260 1000H700Z" style={{ fill: "var(--fx3)" }} />
        <path d="M1100 660L1600 760V1000H1260Z" style={{ fill: "var(--fx1)" }} />
        <g className="bgfx__edges">
          <path d="M640 0L420 360L0 300M420 360L980 300L1180 0M980 300L1600 420M420 360L560 720L0 820M560 720L1100 660L980 300M1100 660L1600 760M560 720L700 1000M1100 660L1260 1000" />
        </g>
      </svg>
      <span className="bgfx__sheen" />
      <span className="bgfx__lamp" />
      {/* Keeps every point of the background within safe contrast for text. */}
      <span className="bgfx__clamp" />
    </div>
  );
}
