import * as THREE from "three";

/**
 * What the glass reflects: a dark studio with two narrow light strips and a dim overhead panel.
 * Black glass then stays black, and only some facets catch a sharp bright line, like a photo of real obsidian.
 */
export function studio(kind: "map" | "hero" = "map") {
  const sc = new THREE.Scene();
  sc.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: "#020203", side: THREE.BackSide })));
  // Strip brightness is HDR: glass reflects only ~4% head-on, so the lights must be studio-bright to show at all.
  const strip = (w: number, h: number, pos: [number, number, number], c: string, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); sc.add(m);
  };
  if (kind === "hero") {
    // Standing plates face the viewer, so they mirror what is behind and above the camera: a long silver strip
    // overhead, a narrow one to the side, and a faint warm strip low down for the glow on the lower edges.
    strip(18, 1.2, [0, 9, 9], "#FFFFFF", 22);
    strip(0.8, 12, [-10, 3, 7], "#DDE4EE", 14);
    strip(0.6, 8, [10, 4, 5], "#AEB8C8", 8);
    strip(14, 0.8, [0, -7, 7], "#FF9A52", 3);
    strip(16, 8, [0, 1, 13], "#8C96A6", 1.6);
    return sc;
  }
  // The plates face up, so they mirror the sky above and beyond the camera: put the lights there.
  strip(16, 0.9, [0, 10, -9], "#FFFFFF", 26);
  strip(0.7, 12, [-8, 11, -3], "#DDE4EE", 16);
  strip(0.5, 9, [9, 9, -2], "#AEB8C8", 10);
  strip(12, 12, [0, 14, 2], "#3A3F48", 0.6);
  return sc;
}

/** Small seeded random, so every shard keeps the same shape between renders. */
export function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * A knapped piece of obsidian: an irregular outline, a broken side, and a top made of conchoidal facets that rise to
 * an off-centre ridge. Flat-shaded, so every facet catches the light on its own like real volcanic glass.
 * Groups: 0 = top facets (the polished face), 1 = sides and bottom (the fracture).
 */
export function shardGeometry(w: number, d: number, t: number, seed: string, n = 7) {
  const r = rng(seed);
  const ring = (scale: number, y: number, jitterY: number) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.55;
    const k = scale * (0.74 + r() * 0.28);
    return new THREE.Vector3(Math.cos(a) * (w / 2) * k, y + (r() - 0.5) * jitterY, Math.sin(a) * (d / 2) * k);
  });
  const bottom = ring(0.9, 0, 0);
  const rim = ring(1, t * 0.42, t * 0.34);
  const mid = rim.map((p, i) => new THREE.Vector3(p.x * (0.6 + r() * 0.1), t * (0.8 + r() * 0.12) + (i % 2 ? 0 : t * 0.06), p.z * (0.58 + r() * 0.1)));
  const apex = new THREE.Vector3((r() - 0.5) * w * 0.34, t * 1.02, (r() - 0.5) * d * 0.28);
  const top: number[] = [], topN: number[] = [], side: number[] = [];
  const ab = new THREE.Vector3(), ac = new THREE.Vector3(), nn = new THREE.Vector3(), cen = new THREE.Vector3();
  /** Push a triangle wound so its normal points away from the shard's centre line (or down, for the base). */
  const tri = (out: number[], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, down = false) => {
    nn.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a));
    cen.copy(a).add(b).add(c).divideScalar(3);
    const outward = down ? -nn.y : nn.x * cen.x + nn.z * cen.z;
    if (outward < 0) out.push(a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z); else out.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  };
  /**
   * A conchoidal facet: the triangle is subdivided and its middle pressed in like a shell, with smooth normals inside
   * the facet and a sharp ridge at its border. The light then flows across each scoop instead of flashing flat.
   */
  const scoop = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, depth: number) => {
    const k = 4;
    let n0 = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    if (n0.y < 0) { const t0 = b; b = c; c = t0; n0 = n0.negate(); } // the polished face must face up
    const pts: THREE.Vector3[] = []; const idx: number[] = [];
    const id = (i: number, j: number) => (i * (2 * k + 3 - i)) / 2 + j;
    for (let i = 0; i <= k; i++) for (let j = 0; j <= k - i; j++) {
      const u = i / k, v = j / k, w = 1 - u - v;
      const p = new THREE.Vector3().addScaledVector(a, w).addScaledVector(b, u).addScaledVector(c, v);
      p.addScaledVector(n0, -depth * 27 * u * v * w);
      pts.push(p);
    }
    for (let i = 0; i < k; i++) for (let j = 0; j < k - i; j++) {
      idx.push(id(i, j), id(i + 1, j), id(i, j + 1));
      if (j < k - i - 1) idx.push(id(i + 1, j), id(i + 1, j + 1), id(i, j + 1));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts); g.setIndex(idx); g.computeVertexNormals();
    const P = g.getAttribute("position"), N = g.getAttribute("normal");
    for (const q of idx) { top.push(P.getX(q), P.getY(q), P.getZ(q)); topN.push(N.getX(q), N.getY(q), N.getZ(q)); }
    g.dispose();
  };
  const dep = t * 0.12;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    // polished face: rim → mid band as two shells, then a shell up to the ridge
    scoop(rim[i]!, mid[j]!, mid[i]!, dep); scoop(rim[i]!, rim[j]!, mid[j]!, dep);
    scoop(mid[i]!, mid[j]!, apex, dep);
    // fracture: rim down to the base, and the base
    tri(side, bottom[i]!, rim[j]!, rim[i]!); tri(side, bottom[i]!, bottom[j]!, rim[j]!);
    tri(side, bottom[j]!, bottom[i]!, new THREE.Vector3(0, 0, 0), true);
  }
  // Side normals stay flat (a crisp fracture); top normals come from the shells above.
  const sideG = new THREE.BufferGeometry(); sideG.setAttribute("position", new THREE.Float32BufferAttribute(side, 3)); sideG.computeVertexNormals();
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([...top, ...side], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([...topN, ...(sideG.getAttribute("normal").array as Float32Array)], 3));
  g.addGroup(0, top.length / 3, 0);
  g.addGroup(top.length / 3, side.length / 3, 1);
  sideG.dispose();
  return g;
}


/** Obsidian glass: mirror-smooth polished face, slightly duller fracture. Shared by the hero sculpture and the map. */
export function makeGlass() {
  const face = new THREE.MeshPhysicalMaterial({ color: "#010102", roughness: 0.04, metalness: 0, ior: 1.49, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1 });
  const side = new THREE.MeshPhysicalMaterial({ color: "#030305", roughness: 0.16, metalness: 0, ior: 1.49, clearcoat: 0.7, clearcoatRoughness: 0.1, envMapIntensity: 0.7, flatShading: true });
  return { face, side };
}

/**
 * A standing plate of obsidian for the hero: an asymmetric outline whose straight breaks are bitten into shallow
 * concave scallops, a broad polished face that swells gently and carries the concentric ripples of a conchoidal
 * fracture spreading from an impact point near one edge, a narrow chamfered edge band and a flat back.
 * The face looks along +Z. Groups: 0 = face (smooth), 1 = edge band and back.
 */
export function plateGeometry(w: number, h: number, t: number, seed: string) {
  const r = rng(seed);
  // Outline: 6 irregular corners, as a radius-by-angle function with scalloped edges.
  const corners = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2 + (r() - 0.5) * 0.5;
    const k = 0.78 + r() * 0.3;
    return new THREE.Vector2(Math.cos(a) * (w / 2) * k, Math.sin(a) * (h / 2) * k);
  }).sort((p, q) => Math.atan2(p.y, p.x) - Math.atan2(q.y, q.x));
  const M = 96, K = 14;
  const outline: THREE.Vector2[] = [];
  for (let m = 0; m < M; m++) {
    const ang = -Math.PI + (m / M) * Math.PI * 2;
    const dir = new THREE.Vector2(Math.cos(ang), Math.sin(ang));
    let hit = 1, s = 0.5;
    for (let i = 0; i < corners.length; i++) {
      const p = corners[i]!, q = corners[(i + 1) % corners.length]!;
      const e = new THREE.Vector2().subVectors(q, p);
      const den = dir.x * e.y - dir.y * e.x;
      if (Math.abs(den) < 1e-9) continue;
      const tt = (p.x * e.y - p.y * e.x) / den, u = (p.x * dir.y - p.y * dir.x) / den;
      if (tt > 0 && u >= 0 && u <= 1) { hit = tt; s = u; break; }
    }
    outline.push(dir.multiplyScalar(hit * (1 - 0.07 * Math.sin(Math.PI * s)))); // concave scallop on each break
  }
  // Impact point just inside one edge; ripples spread from it across the face.
  const imp = outline[Math.floor(r() * M)]!.clone().multiplyScalar(0.92);
  const dMax = Math.max(w, h);
  const face = (x: number, y: number, f: number) => {
    const d = Math.hypot(x - imp.x, y - imp.y);
    const dome = (1 - f * f) * t * 0.2;
    const ripple = Math.cos(d * 5.4) * Math.exp(-d / (dMax * 0.6)) * t * 0.17;
    return t / 2 + dome + ripple;
  };
  const pos: number[] = [], idx: number[] = [];
  // Face: rings from the centre out to the edge.
  for (let k = 0; k <= K; k++) {
    const f = k / K;
    for (let m = 0; m < M; m++) { const o = outline[m]!; const x = o.x * f, y = o.y * f; pos.push(x, y, face(x, y, f)); }
  }
  const at = (k: number, m: number) => k * M + (m % M);
  for (let k = 0; k < K; k++) for (let m = 0; m < M; m++) idx.push(at(k, m), at(k + 1, m), at(k + 1, m + 1), at(k, m), at(k + 1, m + 1), at(k, m + 1));
  const faceCount = idx.length;
  // Edge band: a chamfer ring slightly inside and below the face edge, then down to the back.
  const base = pos.length / 3;
  for (let m = 0; m < M; m++) { const o = outline[m]!; pos.push(o.x * 1.02, o.y * 1.02, t * 0.2); }
  for (let m = 0; m < M; m++) { const o = outline[m]!; pos.push(o.x * 0.97, o.y * 0.97, -t / 2); }
  const rim = (m: number) => at(K, m), ch = (m: number) => base + (m % M), bk = (m: number) => base + M + (m % M);
  for (let m = 0; m < M; m++) {
    idx.push(rim(m), ch(m), ch(m + 1), rim(m), ch(m + 1), rim(m + 1));
    idx.push(ch(m), bk(m), bk(m + 1), ch(m), bk(m + 1), ch(m + 1));
  }
  const center = pos.length / 3; pos.push(0, 0, -t / 2);
  for (let m = 0; m < M; m++) idx.push(center, bk(m + 1), bk(m));
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.addGroup(0, faceCount, 0);
  g.addGroup(faceCount, idx.length - faceCount, 1);
  g.computeVertexNormals();
  return g;
}

/**
 * Input comes first: for a short moment after any press, 3D scenes skip drawing so the click handler, the panel
 * and the page update run without waiting for a frame of WebGL.
 */
let busyUntil = 0;
if (typeof window !== "undefined") {
  const mark = () => { busyUntil = performance.now() + 320; };
  window.addEventListener("pointerdown", mark, { capture: true, passive: true });
  window.addEventListener("keydown", mark, { capture: true, passive: true });
}
export const inputBusy = () => performance.now() < busyUntil;
export const busyLeft = () => Math.max(0, busyUntil - performance.now());
