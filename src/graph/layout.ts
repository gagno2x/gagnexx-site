import { edges, modules, type ModuleId } from "../data/modules";

export interface NodePos { id: ModuleId; x: number; y: number; z: number; ring: 0 | 1 }

/**
 * One layout for both views. Entry modules sit on the inner ring, the rest on a wider, deeper outer ring.
 * x/y are in "scene units" (−1…1 roughly, y up); z adds depth for the 3D view only.
 */
export const layout: Record<ModuleId, NodePos> = (() => {
  const entry = modules.filter((m) => m.entry);
  const rest = modules.filter((m) => !m.entry);
  const out = {} as Record<ModuleId, NodePos>;
  entry.forEach((m, i) => {
    const a = (i / entry.length) * Math.PI * 2 + Math.PI / 2;
    out[m.id] = { id: m.id, x: Math.cos(a) * 0.62, y: Math.sin(a) * 0.6, z: 0.15 * Math.sin(a * 2), ring: 0 };
  });
  rest.forEach((m, i) => {
    const a = (i / rest.length) * Math.PI * 2 + Math.PI / 2 + Math.PI / rest.length;
    out[m.id] = { id: m.id, x: Math.cos(a) * 1.0, y: Math.sin(a) * 0.96, z: -0.55 + 0.2 * Math.cos(a * 3), ring: 1 };
  });
  return out;
})();

export const edgesOf = (id: ModuleId) => edges.filter((e) => e.from === id || e.to === id);
