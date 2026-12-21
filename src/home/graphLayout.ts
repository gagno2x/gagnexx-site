import { groups, type GroupId } from "../data/groups";
import type { ModuleId } from "../data/modules";

/** World size of the graph plane, in CSS pixels before scaling. */
export const W = 900, H = 620;
export const CENTER = { x: 450, y: 310 };

export const HUB: Record<GroupId, { x: number; y: number }> = {
  events: { x: 222, y: 215 },
  support: { x: 690, y: 215 },
  order: { x: 455, y: 468 },
};

/** Hand-placed so every label has room: each module sits 110–160 px from its hub and from its neighbours. */
const PLACE: Record<ModuleId, [number, number]> = {
  suggestions: [95, 120], confessions: [215, 72], cards: [350, 105], voice: [72, 245], levels: [105, 375], fun: [245, 350], giveaways: [190, 480],
  tickets: [585, 88], roles: [720, 78], announce: [832, 130], custom: [848, 252], utility: [812, 365], core: [680, 352],
  moderation: [602, 562], protection: [455, 588], setup: [308, 562],
};
export const NODE: Record<ModuleId, { x: number; y: number; group: GroupId }> = Object.fromEntries(
  groups.flatMap((g) => g.items.map((m) => [m, { x: PLACE[m][0], y: PLACE[m][1], group: g.id }])),
) as Record<ModuleId, { x: number; y: number; group: GroupId }>;


/** Leaf positions for a module's commands: a short arc further out from its hub. */
export function leaves(m: ModuleId, count: number) {
  const p = NODE[m], hub = HUB[p.group];
  const a0 = Math.atan2(p.y - hub.y, p.x - hub.x);
  const spread = Math.min(2.1, 0.58 * count);
  return Array.from({ length: count }, (_, i) => {
    const a = a0 + (count === 1 ? 0 : -spread / 2 + (spread * i) / (count - 1));
    const r = 104 + (i % 2) * 46;
    return { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r };
  });
}

/** A gentle curve between two points, bent away from the centre so cross links don't run through hubs. */
export function curve(a: { x: number; y: number }, b: { x: number; y: number }, bendIn = 0.18, flip = false, avoid: { x: number; y: number }[] = []) {
  // Short links bend more, so their label clears both nodes.
  const bend = Math.max(bendIn, 48 / (Math.hypot(b.x - a.x, b.y - a.y) || 1));
  const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const dx = mx - CENTER.x, dy = my - CENTER.y;
  const d = Math.hypot(b.x - a.x, b.y - a.y) * bend;
  // A pair of opposite links between the same modules bends to both sides of the straight line.
  const ux = flip ? -(b.y - a.y) : dx, uy = flip ? b.x - a.x : dy;
  const ul = Math.hypot(ux, uy) || 1;
  const cx = mx + (ux / ul) * d * (flip ? 1.6 : 1), cy = my + (uy / ul) * d * (flip ? 1.6 : 1);
  const at = (t: number) => ({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * cx + t * t * b.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * cy + t * t * b.y });
  // Put the label where the curve is farthest from every node and hub, so it never covers a node's name.
  const obstacles = [CENTER, ...Object.values(HUB), ...Object.values(NODE), ...avoid, ...avoid];
  let best = at(0.5), score = -1;
  for (let t = 0.3; t <= 0.701; t += 0.05) {
    const p = at(t);
    const d = Math.min(...obstacles.map((o) => Math.hypot(o.x - p.x, (o.y - p.y) * 1.6)));
    if (d > score) { score = d; best = p; }
  }
  return { d: `M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`, mid: best };
}

/** Seeded far-layer dots, the same on server and client. */
export function farDots(count = 70) {
  let h = 2166136261;
  const rnd = () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return Array.from({ length: count }, () => ({ x: rnd() * (W + 300) - 150, y: rnd() * (H + 200) - 100, r: 0.8 + rnd() * 1.8 }));
}
