import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useBus } from "../demos/bus";

/**
 * Site-wide backdrop: matte graphite, thin links, rare points of light and clear depth. Each page draws its own
 * pattern from the same language:
 *   home      — three planes of a node network that drift at different speeds as you scroll
 *   commands  — a calm grid
 *   demo      — the scenario's route: steps light up node by node and close into a loop when done
 *   docs      — a quiet field with a soft band that follows the current section
 * It never takes pointer events, draws only when something changes, and stops when the tab is hidden.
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

interface Pt { x: number; y: number; r: number; layer: 0 | 1 | 2; glow: boolean }
const PAR = [0.12, 0.3, 0.55];
const ALPHA = [0.22, 0.42, 0.62];

function rng(seed: number) {
  let h = seed >>> 0;
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const g = (n: string, f: string) => cs.getPropertyValue(n).trim() || f;
  return { line: g("--line", "#2A2E37"), edge: g("--edge", "#6E7889"), accent: g("--accent", "#C9D3DF"), text2: g("--text2", "#A9B1BE"), side: document.documentElement.dataset.side ?? "dark" };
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
    let w = 0, h = 0, dpr = 1, raf = 0, timer = 0;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      const r = rng(state.current.variant.length * 977 + 13);
      const area = (w * h) / 1e5;
      const counts = state.current.variant === "home" ? [Math.round(area * 4), Math.round(area * 1.8), Math.round(area * 0.6)]
        : state.current.variant === "docs" ? [Math.round(area * 1.6), Math.round(area * 0.5), 0]
        : [Math.round(area * 2), Math.round(area * 0.7), Math.round(area * 0.2)];
      pts = [];
      counts.forEach((n, layer) => { for (let i = 0; i < n; i++) pts.push({ x: r() * w, y: r() * h * 1.6, r: [0.8, 1.5, 2.4][layer]! + r() * [0.6, 0.9, 1.1][layer]!, layer: layer as 0 | 1 | 2, glow: layer === 2 && r() < 0.35 }); });
      edges = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        if (a.layer === 0) continue;
        const near = pts.map((b, j) => ({ j, d: b.layer === a.layer && j !== i ? Math.hypot(b.x - a.x, b.y - a.y) : Infinity })).sort((p, q) => p.d - q.d).slice(0, 2);
        for (const n of near) if (n.d < 260) edges.push([i, n.j]);
      }
    };

    const draw = (t: number) => {
      const st = state.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const scroll = window.scrollY;
      const dark = colors.side === "dark";
      const mul = dark ? 1 : 0.7;

      if (st.variant === "commands" || st.variant === "demo") {
        ctx.strokeStyle = colors.line; ctx.globalAlpha = 0.28 * mul; ctx.lineWidth = 1;
        const step = 44, off = -(scroll * 0.2) % step;
        ctx.beginPath();
        for (let x = 0; x < w; x += step) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, h); }
        for (let y = off; y < h; y += step) { ctx.moveTo(0, y + 0.5); ctx.lineTo(w, y + 0.5); }
        ctx.stroke();
      }

      const pos = (p: Pt) => ({ x: p.x, y: p.y - scroll * PAR[p.layer]! - (p.layer ? 0 : 0) });
      ctx.lineWidth = 1;
      for (const [i, j] of edges) {
        const a = pts[i]!, b = pts[j]!, pa = pos(a), pb = pos(b);
        if ((pa.y < -40 && pb.y < -40) || (pa.y > h + 40 && pb.y > h + 40)) continue;
        ctx.strokeStyle = colors.edge; ctx.globalAlpha = ALPHA[a.layer]! * 0.35 * mul;
        ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
      }
      for (const p of pts) {
        const q = pos(p);
        if (q.y < -10 || q.y > h + 10) continue;
        ctx.globalAlpha = ALPHA[p.layer]! * mul;
        ctx.fillStyle = p.glow ? colors.accent : colors.edge;
        if (p.glow && !reduce.matches) ctx.globalAlpha = (0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t / 1400 + p.x))) * mul;
        ctx.beginPath(); ctx.arc(q.x, q.y, p.r, 0, Math.PI * 2); ctx.fill();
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

    const frame = () => { raf = 0; draw(performance.now()); };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(frame); };
    redraw.current = schedule;
    // Only the rare glowing points move; they tick a few times a second while the tab is visible.
    const tick = () => {
      clearInterval(timer);
      if (reduce.matches || document.hidden || state.current.variant !== "home") return;
      timer = window.setInterval(schedule, 120);
    };
    const onTheme = () => { colors = readColors(); schedule(); };
    const onResize = () => { build(); schedule(); };
    build(); schedule(); tick();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("gx-theme", onTheme);
    document.addEventListener("visibilitychange", tick);
    reduce.addEventListener("change", tick);
    return () => {
      cancelAnimationFrame(raf); clearInterval(timer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("gx-theme", onTheme);
      document.removeEventListener("visibilitychange", tick);
      reduce.removeEventListener("change", tick);
    };
  }, [variant]);

  if (variant === "plain") return null;
  return <canvas ref={cv} className="backdrop" aria-hidden="true" />;
}
