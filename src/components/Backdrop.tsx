import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useBus } from "../demos/bus";

/**
 * Site-wide backdrop: matte graphite, thin links, rare points of light and clear depth. Each page draws its own
 * pattern from the same language:
 *   home      — three planes of a node network that drift at different speeds as you scroll
 *   commands  — a calm grid
 *   demo      — the scenario's route: steps light up node by node and close into a loop when done
 *   docs      — a quiet field with a soft band that follows the current section
 * It never takes pointer events: it follows the pointer from the window (a soft light, nearest points linked,
 * points leaning in) and answers a press with a ripple. It animates only while something moves and stops when the
 * tab is hidden; with reduced motion it stays still and only lights the points near the pointer.
 */
export type BackdropVariant = "home" | "commands" | "demo" | "docs" | "plain";

interface Ctx { focusY: number | null; setFocusY: (y: number | null) => void }
const BackdropCtx = createContext<Ctx>({ focusY: null, setFocusY: () => {} });
export function BackdropProvider({ children }: { children: ReactNode }) {
  const [focusY, setFocusY] = useState<number | null>(null);
  const v = useMemo(() => ({ focusY, setFocusY }), [focusY]);
  return <BackdropCtx.Provider value={v}>{children}</BackdropCtx.Provider>;
}
export const useBackdropFocus = () => useContext(BackdropCtx).setFocusY;

interface Pt { x: number; y: number; r: number; layer: 0 | 1 | 2; glow: boolean; ph: number }
const PAR = [0.12, 0.3, 0.55];
const ALPHA = [0.22, 0.42, 0.62];
/** How far the cursor reaches, and how strongly each plane leans towards it (near planes lean more). */
const REACH = 190;
const LEAN = [3, 7, 12];
const DRIFT = [2.5, 5, 8];

function rng(seed: number) {
  let h = seed >>> 0;
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const g = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
  return { bg: g("--bg", "#0E0F12"), line: g("--line", "#2A2E37"), edge: g("--edge", "#6E7889"), accent: g("--accent", "#C9D3DF"), text2: g("--text2", "#A9B1BE"), side: document.documentElement.dataset.side ?? "dark" };
}

export function Backdrop({ variant }: { variant: BackdropVariant }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const bus = useBus();
  const { focusY } = useContext(BackdropCtx);
  const state = useRef({ variant, route: { total: 0, step: 0 }, focusY: null as number | null });
  const redraw = useRef<() => void>(() => {});
  state.current.variant = variant;
  state.current.route = { total: variant === "demo" ? bus.total : 0, step: bus.step };
  state.current.focusY = focusY;

  useEffect(() => { redraw.current(); }, [variant, bus.total, bus.step, focusY]);

  useEffect(() => {
    const canvas = cv.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let colors = readColors();
    let pts: Pt[] = [];
    let edges: [number, number][] = [];
    let w = 0, h = 0, dpr = 1, raf = 0, last = 0;
    // The static layers (fine dust, vignette, haze) are painted once into their own canvas.
    const still = document.createElement("canvas");
    const sctx = still.getContext("2d")!;
    // The page itself takes every click: the canvas only listens on the window, so it never blocks a control.
    const ptr = { x: -9999, y: -9999, on: false, at: 0, ex: -9999, ey: -9999 };
    const waves: { x: number; y: number; t0: number }[] = [];

    const paintStill = () => {
      still.width = canvas.width; still.height = canvas.height;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.clearRect(0, 0, w, h);
      const dark = colors.side === "dark";
      const r = rng(4242);
      // Dust: many faint specks, a few in small clusters, like a far field of notes.
      const dust = Math.round((w * h) / 2600);
      sctx.fillStyle = colors.edge;
      for (let i = 0; i < dust; i++) {
        const cluster = r() < 0.25;
        const x = r() * w, y = r() * h;
        sctx.globalAlpha = (dark ? 0.1 : 0.08) + r() * (dark ? 0.16 : 0.1);
        sctx.beginPath(); sctx.arc(x, y, 0.4 + r() * 0.7, 0, Math.PI * 2); sctx.fill();
        if (cluster) for (let k = 0; k < 3; k++) { sctx.beginPath(); sctx.arc(x + (r() - 0.5) * 18, y + (r() - 0.5) * 18, 0.4 + r() * 0.4, 0, Math.PI * 2); sctx.fill(); }
      }
      // Haze: a soft light high up, so the page has a source of light and depth.
      const hz = sctx.createRadialGradient(w * 0.62, h * 0.08, 0, w * 0.62, h * 0.08, Math.max(w, h) * 0.7);
      hz.addColorStop(0, colors.accent); hz.addColorStop(1, "transparent");
      sctx.globalAlpha = dark ? 0.06 : 0.05; sctx.fillStyle = hz; sctx.fillRect(0, 0, w, h);
      // Vignette: the edges fall off into the page colour.
      const vg = sctx.createRadialGradient(w / 2, h * 0.45, Math.min(w, h) * 0.35, w / 2, h * 0.45, Math.max(w, h) * 0.85);
      vg.addColorStop(0, "transparent"); vg.addColorStop(1, dark ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.06)");
      sctx.globalAlpha = 1; sctx.fillStyle = vg; sctx.fillRect(0, 0, w, h);
    };

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const r = rng(state.current.variant.length * 977 + 13);
      const area = (w * h) / 1e5;
      const counts = state.current.variant === "home" ? [Math.round(area * 6), Math.round(area * 2.6), Math.round(area * 0.9)]
        : state.current.variant === "docs" ? [Math.round(area * 2.2), Math.round(area * 0.8), Math.round(area * 0.15)]
        : [Math.round(area * 3), Math.round(area * 1.1), Math.round(area * 0.35)];
      pts = [];
      counts.forEach((n, layer) => { for (let i = 0; i < n; i++) pts.push({ x: r() * w, y: r() * h * 1.6, r: [0.8, 1.5, 2.4][layer]! + r() * [0.6, 0.9, 1.1][layer]!, layer: layer as 0 | 1 | 2, glow: layer === 2 ? r() < 0.4 : layer === 1 && r() < 0.06, ph: r() * Math.PI * 2 }); });
      edges = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        const near = pts.map((b, j) => ({ j, d: b.layer === a.layer && j > i ? Math.hypot(b.x - a.x, b.y - a.y) : Infinity })).sort((p, q) => p.d - q.d).slice(0, a.layer === 0 ? 1 : 2);
        for (const n of near) if (n.d < (a.layer === 0 ? 120 : 260)) edges.push([i, n.j]);
      }
      paintStill();
    };

    const draw = (t: number) => {
      const st = state.current;
      const still_ = reduce.matches;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(still, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const scroll = window.scrollY;
      const dark = colors.side === "dark";
      const mul = dark ? 1 : 0.7;
      // The cursor eases towards the pointer, so the light glides instead of jumping.
      ptr.ex += (ptr.x - ptr.ex) * (still_ ? 1 : 0.18); ptr.ey += (ptr.y - ptr.ey) * (still_ ? 1 : 0.18);
      const fade = ptr.on ? 1 : Math.max(0, 1 - (t - ptr.at) / 700);

      if (st.variant === "commands" || st.variant === "demo") {
        ctx.strokeStyle = colors.line; ctx.lineWidth = 1;
        const step = 44, off = -(scroll * 0.2) % step;
        ctx.globalAlpha = 0.28 * mul;
        ctx.beginPath();
        for (let x = 0; x < w; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
        for (let y = off; y < h; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
        ctx.stroke();
        // Grid crossings near the cursor brighten into small ticks.
        if (fade > 0) {
          ctx.fillStyle = colors.accent;
          for (let x = 0; x < w; x += step) for (let y = off; y < h; y += step) {
            const d = Math.hypot(x - ptr.ex, y - ptr.ey);
            if (d > REACH) continue;
            ctx.globalAlpha = (1 - d / REACH) * 0.5 * fade * mul;
            ctx.fillRect(x - 1, y - 1, 2.5, 2.5);
          }
        }
      }

      // Positions: parallax by plane, a slow drift, a lean towards the cursor and a push from a passing wave.
      const P = pts.map((p) => {
        let x = p.x, y = p.y - scroll * PAR[p.layer]!;
        if (!still_) { x += Math.sin(t / 9000 + p.ph) * DRIFT[p.layer]!; y += Math.cos(t / 11000 + p.ph * 1.3) * DRIFT[p.layer]!; }
        let lit = 0;
        const d = Math.hypot(x - ptr.ex, y - ptr.ey);
        if (fade > 0 && d < REACH) {
          lit = (1 - d / REACH) * fade;
          if (!still_ && d > 1) { const k = (lit * LEAN[p.layer]!) / d; x += (ptr.ex - x) * k; y += (ptr.ey - y) * k; }
        }
        for (const wv of waves) {
          const rad = Math.max(0, t - wv.t0) * 0.55, dw = Math.hypot(x - wv.x, y - wv.y), band = Math.abs(dw - rad);
          if (band < 34) {
            const life = Math.max(0, 1 - rad / 560), f = (1 - band / 34) * life;
            lit = Math.max(lit, f);
            if (dw > 1) { x += ((x - wv.x) / dw) * f * 6 * (p.layer + 1); y += ((y - wv.y) / dw) * f * 6 * (p.layer + 1); }
          }
        }
        return { x, y, lit };
      });

      ctx.lineWidth = 1;
      for (const [i, j] of edges) {
        const a = P[i]!, b = P[j]!, L = pts[i]!.layer;
        if ((a.y < -40 && b.y < -40) || (a.y > h + 40 && b.y > h + 40)) continue;
        const lit = Math.max(a.lit, b.lit);
        ctx.strokeStyle = lit > 0.05 ? colors.accent : colors.edge;
        ctx.globalAlpha = (ALPHA[L]! * (L === 0 ? 0.25 : 0.35) + lit * 0.45) * mul;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      }

      // The cursor joins the nearest points with thin lines, like a note being linked.
      if (fade > 0 && ptr.ex > -999) {
        const near = P.map((q, i) => ({ q, i, d: Math.hypot(q.x - ptr.ex, q.y - ptr.ey) })).filter((n) => n.d < REACH && pts[n.i]!.layer > 0).sort((a, b) => a.d - b.d).slice(0, 4);
        ctx.strokeStyle = colors.accent;
        for (const n of near) { ctx.globalAlpha = (1 - n.d / REACH) * 0.8 * fade * mul; ctx.beginPath(); ctx.moveTo(ptr.ex, ptr.ey); ctx.lineTo(n.q.x, n.q.y); ctx.stroke(); }
        const halo = ctx.createRadialGradient(ptr.ex, ptr.ey, 0, ptr.ex, ptr.ey, REACH);
        halo.addColorStop(0, colors.accent); halo.addColorStop(1, "transparent");
        ctx.globalAlpha = (dark ? 0.13 : 0.08) * fade; ctx.fillStyle = halo;
        ctx.fillRect(ptr.ex - REACH, ptr.ey - REACH, REACH * 2, REACH * 2);
      }

      P.forEach((q, i) => {
        const p = pts[i]!;
        if (q.y < -10 || q.y > h + 10) return;
        const pulse = p.glow && !still_ ? 0.5 + 0.5 * Math.sin(t / 1400 + p.ph * 3) : 0.5;
        const base = p.glow ? 0.3 + 0.4 * pulse : ALPHA[p.layer]!;
        ctx.globalAlpha = Math.min(1, base + q.lit * 0.85) * mul;
        ctx.fillStyle = p.glow || q.lit > 0.2 ? colors.accent : colors.edge;
        const rr = p.r + q.lit * 2;
        ctx.beginPath(); ctx.arc(q.x, q.y, rr, 0, Math.PI * 2); ctx.fill();
        if (p.glow || q.lit > 0.4) { ctx.globalAlpha = (0.08 + 0.12 * pulse + q.lit * 0.15) * mul; ctx.beginPath(); ctx.arc(q.x, q.y, rr * 4, 0, Math.PI * 2); ctx.fill(); }
      });

      // Ripples from a press on the page: a thin ring with a soft trailing band.
      for (let k = waves.length - 1; k >= 0; k--) {
        const wv = waves[k]!, rad = Math.max(0, t - wv.t0) * 0.55, life = 1 - rad / 560;
        if (life <= 0) { waves.splice(k, 1); continue; }
        ctx.strokeStyle = colors.accent; ctx.lineWidth = 1.2;
        ctx.globalAlpha = life * 0.75 * mul; ctx.beginPath(); ctx.arc(wv.x, wv.y, rad, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = life * 0.3 * mul; ctx.beginPath(); ctx.arc(wv.x, wv.y, Math.max(0, rad * 0.6), 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 14; ctx.globalAlpha = life * 0.1 * mul; ctx.beginPath(); ctx.arc(wv.x, wv.y, Math.max(0, rad - 8), 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 1;
      }

      // Demo: the scenario's route on the right edge.
      if (st.variant === "demo" && st.route.total > 0) {
        const n = st.route.total, x0 = w - Math.min(140, w * 0.14), top = h * 0.22, span = h * 0.56;
        const nodes = Array.from({ length: n }, (_, i) => ({ x: x0 + (i % 2 ? 34 : -34), y: top + (span * i) / Math.max(1, n - 1) }));
        const lit = st.route.step;
        const done = lit >= n;
        ctx.lineWidth = 1.5;
        for (let i = 0; i < n - 1; i++) {
          const on = i + 1 < lit || done;
          ctx.strokeStyle = on ? colors.accent : colors.edge; ctx.globalAlpha = on ? 0.85 : 0.3;
          ctx.beginPath(); ctx.moveTo(nodes[i]!.x, nodes[i]!.y); ctx.lineTo(nodes[i + 1]!.x, nodes[i + 1]!.y); ctx.stroke();
        }
        if (done && n > 2) {
          ctx.strokeStyle = colors.accent; ctx.globalAlpha = 0.5; ctx.setLineDash([4, 6]);
          ctx.beginPath(); ctx.moveTo(nodes[n - 1]!.x, nodes[n - 1]!.y);
          ctx.quadraticCurveTo(x0 + 90, top + span / 2, nodes[0]!.x, nodes[0]!.y); ctx.stroke(); ctx.setLineDash([]);
        }
        nodes.forEach((p, i) => {
          const on = i < lit || done;
          ctx.globalAlpha = on ? 1 : 0.4;
          ctx.fillStyle = on ? colors.accent : colors.line;
          ctx.beginPath(); ctx.arc(p.x, p.y, on ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
          if (on) { ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(p.x, p.y, 14, 0, Math.PI * 2); ctx.fill(); }
        });
      }

      // Docs: a soft band at the current section's heading.
      if (st.variant === "docs" && st.focusY != null) {
        const y = st.focusY;
        const g = ctx.createLinearGradient(0, y - 60, 0, y + 60);
        g.addColorStop(0, "transparent"); g.addColorStop(0.5, colors.accent); g.addColorStop(1, "transparent");
        ctx.globalAlpha = dark ? 0.07 : 0.06; ctx.fillStyle = g; ctx.fillRect(0, y - 60, w, 120);
      }
      ctx.globalAlpha = 1;
    };

    // Loop: runs while something moves (drift on the home page, the cursor's light, a ripple) and the tab is
    // visible; otherwise a single frame is drawn on change. Drift alone runs at ~30 fps to stay light.
    const busy = (t: number) => !reduce.matches && !document.hidden && (waves.length > 0 || ptr.on || t - ptr.at < 800 || Math.hypot(ptr.x - ptr.ex, ptr.y - ptr.ey) > 0.5);
    const idleMotion = () => !reduce.matches && !document.hidden && state.current.variant === "home";
    const frame = (t: number) => {
      raf = 0;
      const hot = busy(t);
      if (hot || t - last > 32 || !idleMotion()) { draw(t); last = t; }
      if (hot || idleMotion()) raf = requestAnimationFrame(frame);
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
    redraw.current = schedule;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" && e.buttons === 0) return;
      ptr.x = e.clientX; ptr.y = e.clientY;
      if (ptr.ex < -999) { ptr.ex = ptr.x; ptr.ey = ptr.y; }
      ptr.on = true; ptr.at = performance.now(); schedule();
    };
    const onLeave = () => { ptr.on = false; ptr.at = performance.now(); schedule(); };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      onMove(e);
      if (!reduce.matches) { waves.push({ x: e.clientX, y: e.clientY, t0: performance.now() }); if (waves.length > 4) waves.shift(); }
      schedule();
    };
    const onUp = (e: PointerEvent) => { if (e.pointerType === "touch") onLeave(); };
    const onOut = (e: PointerEvent) => { if (!e.relatedTarget) onLeave(); };
    const onTheme = () => { colors = readColors(); paintStill(); schedule(); };
    const onResize = () => { build(); schedule(); };
    build(); schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("gx-theme", onTheme);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onLeave, { passive: true });
    document.addEventListener("pointerout", onOut, { passive: true });
    window.addEventListener("blur", onLeave);
    document.addEventListener("visibilitychange", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("gx-theme", onTheme);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onLeave);
      document.removeEventListener("pointerout", onOut);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, [variant]);

  if (variant === "plain") return null;
  return <canvas ref={cv} className="backdrop" aria-hidden="true" />;
}
