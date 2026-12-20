import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { moduleById, type ModuleId } from "../data/modules";
import { groups, type GroupId } from "../data/groups";
import type { Tokens } from "../theme/ThemeProvider";
import { MAP_TX } from "./ModuleMap";

/*
 * The module map as black volcanic glass on a table, lit by one narrow light from the side.
 * Centre: the DZE emblem. Around it: three group plates. A group's branch draws itself out from the plate and
 * fans into module plates; folding runs the same animation backwards. Only one branch is open at a time, and the
 * animation always runs from wherever it currently is, so rapid clicks can't duplicate or strand a branch.
 * The camera never moves. Every label is an HTML button projected onto its plate.
 */

type Labels = MutableRefObject<Map<string, HTMLButtonElement>>;
interface Props {
  open: GroupId | null; selected: ModuleId | null; onGroup: (g: GroupId) => void; onModule: (m: ModuleId | null) => void;
  tokens: Tokens; reduced: boolean; labels: Labels; onLost: () => void; lang: "ru" | "en";
}

const GROUP_POS: Record<GroupId, THREE.Vector3> = {
  events: new THREE.Vector3(-3.0, 0, -1.7),
  support: new THREE.Vector3(3.0, 0, -1.7),
  order: new THREE.Vector3(0, 0, 2.0),
};
const GROUP_SIZE = { w: 2.6, d: 1.1, t: 0.42 };
const MOD_SIZE = { w: 1.95, d: 0.74, t: 0.3 };

/**
 * Where each module lands when its branch is open. Only one branch is open at a time, so each one may use the
 * whole free area on its side: the top groups unfold downwards in two columns, the front group in a row below it.
 */
const SLOTS: Record<GroupId, [number, number][]> = {
  events: [[-2.4, -0.55], [-4.45, -0.55], [-2.4, 0.4], [-4.45, 0.4], [-2.4, 1.35], [-4.45, 1.35], [-3.42, 2.3]],
  support: [[2.4, -0.55], [4.45, -0.55], [2.4, 0.4], [4.45, 0.4], [3.42, 1.35]],
  order: [[-2.3, 3.25], [0, 3.45], [2.3, 3.25]],
};
const MOD_POS = new Map<ModuleId, THREE.Vector3>();
for (const g of groups) g.items.forEach((id, i) => { const [x, z] = SLOTS[g.id][i]!; MOD_POS.set(id, new THREE.Vector3(x, 0, z)); });

/**
 * What the glass reflects: a dark studio with two narrow light strips and a dim overhead panel.
 * Black glass then stays black, and only some facets catch a sharp bright line, like a photo of real obsidian.
 */
function studio() {
  const sc = new THREE.Scene();
  sc.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: "#020203", side: THREE.BackSide })));
  // Strip brightness is HDR: glass reflects only ~4% head-on, so the lights must be studio-bright to show at all.
  const strip = (w: number, h: number, pos: [number, number, number], c: string, power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); sc.add(m);
  };
  // The plates face up, so they mirror the sky above and beyond the camera: put the lights there.
  strip(16, 0.9, [0, 10, -9], "#FFFFFF", 26);
  strip(0.7, 12, [-8, 11, -3], "#DDE4EE", 16);
  strip(0.5, 9, [9, 9, -2], "#AEB8C8", 10);
  strip(12, 12, [0, 14, 2], "#3A3F48", 0.6);
  return sc;
}

/** Small seeded random, so every shard keeps the same shape between renders. */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * A knapped piece of obsidian: an irregular outline, a broken side, and a top made of conchoidal facets that rise to
 * an off-centre ridge. Flat-shaded, so every facet catches the light on its own like real volcanic glass.
 * Groups: 0 = top facets (the polished face), 1 = sides and bottom (the fracture).
 */
function shardGeometry(w: number, d: number, t: number, seed: string, n = 7) {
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
  const tri = (out: number[], a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => out.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  /**
   * A conchoidal facet: the triangle is subdivided and its middle pressed in like a shell, with smooth normals inside
   * the facet and a sharp ridge at its border. The light then flows across each scoop instead of flashing flat.
   */
  const scoop = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, depth: number) => {
    const k = 4;
    const n0 = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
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
    tri(side, bottom[j]!, bottom[i]!, new THREE.Vector3(0, 0, 0));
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

/** Obsidian: black glass (n≈1.49), mirror-smooth facets with a faint silver sheen, a slightly duller fracture. */
function useGlass(tokens: Tokens) {
  return useMemo(() => {
    const face = new THREE.MeshPhysicalMaterial({ color: "#010102", roughness: 0.04, metalness: 0, ior: 1.49, clearcoat: 1, clearcoatRoughness: 0.02,
      envMapIntensity: 1, flatShading: false, transparent: true });
    const side = new THREE.MeshPhysicalMaterial({ color: "#030305", roughness: 0.16, metalness: 0, ior: 1.49, clearcoat: 0.7, clearcoatRoughness: 0.1,
      envMapIntensity: 0.7, flatShading: true, transparent: true });
    return { face, side, accent: new THREE.Color(tokens.accent), none: new THREE.Color("#000000") };
  }, [tokens.accent]);
}

function Plate({ size, pos, glass, name }: { size: { w: number; d: number; t: number }; pos: THREE.Vector3; glass: ReturnType<typeof useGlass>; name: string }) {
  const geo = useMemo(() => shardGeometry(size.w, size.d, size.t, name), [size, name]);
  const mats = useMemo(() => [glass.face.clone(), glass.side.clone()], [glass]);
  useEffect(() => () => { geo.dispose(); mats.forEach((m) => m.dispose()); }, [geo, mats]);
  return (
    <group name={name} position={pos}>
      <mesh geometry={geo} material={mats} />
    </group>
  );
}

function Scene({ open, selected, tokens, reduced, labels }: Props) {
  const { camera, size, invalidate, scene } = useThree();
  const glass = useGlass(tokens);
  const emblem = useMemo(() => shardGeometry(1.8, 1.5, 1.1, "dze-core", 8), []);
  const { gl } = useThree();
  // Reflections are what make black glass read as glass: a soft studio environment for the facets to mirror.
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(studio(), 0.02).texture;
    scene.environment = env;
    invalidate();
    return () => { scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene, invalidate]);
  const prog = useRef<Record<GroupId, number>>({ events: 0, support: 0, order: 0 });
  const pulses = useRef<THREE.Mesh[]>([]);
  const halo = useRef<THREE.Mesh>(null);
  const visible = useRef(true);
  const { gl: glr } = useThree();
  // Stop the pulse loop when the map scrolls out of view.
  useEffect(() => {
    const io = new IntersectionObserver(([en]) => { visible.current = !!en?.isIntersecting; if (visible.current) invalidate(); });
    io.observe(glr.domElement);
    return () => io.disconnect();
  }, [glr, invalidate]);
  const lines = useMemo(() => {
    const out = new Map<string, THREE.BufferGeometry>();
    for (const g of groups) {
      out.set(`stem-${g.id}`, new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.02, 0), GROUP_POS[g.id].clone().setY(0.02)]));
      for (const id of g.items) out.set(id, new THREE.BufferGeometry().setFromPoints([GROUP_POS[g.id].clone().setY(0.02), GROUP_POS[g.id].clone().setY(0.02)]));
    }
    return out;
  }, []);
  useEffect(() => () => { emblem.dispose(); lines.forEach((l) => l.dispose()); }, [emblem, lines]);
  useEffect(() => { invalidate(); }, [open, selected, tokens, size, invalidate]);

  const tmp = useMemo(() => new THREE.Vector3(), []);
  const tmp2 = useMemo(() => new THREE.Vector3(), []);
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);

  /** Place an HTML label on top of a plate and size its hit area to the plate's projected width. */
  const place = (el: HTMLButtonElement | undefined, p: THREE.Vector3, w: number, top: number, opacity: number) => {
    if (!el) return;
    tmp.set(p.x, top, p.z).project(camera);
    tmp2.set(p.x + w / 2, top, p.z).project(camera);
    const x = (tmp.x * 0.5 + 0.5) * size.width, y = (-tmp.y * 0.5 + 0.5) * size.height;
    const half = Math.abs((tmp2.x - tmp.x) * 0.5 * size.width);
    el.style.width = `${Math.max(96, half * 2 - 8).toFixed(0)}px`;
    el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
    el.style.opacity = opacity.toFixed(3);
    el.style.visibility = opacity < 0.02 ? "hidden" : "visible";
  };

  /*
   * Each branch opens in its own way, and the same motion runs backwards when it folds:
   *  - events  (keeps the server alive): modules burst out along arcs, spinning as they land;
   *  - support (helps people): modules slide out one after another, like a queue being served;
   *  - order   (keeps order): modules rise out of the floor at their places, like shields.
   * While a branch is open, light pulses run from the centre through the group to each module: the branch at work.
   */
  const backOut = (t: number) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  const clock = useRef(0);
  useFrame((_, dt) => {
    const narrow = size.width / size.height < 1.25;
    camera.position.set(0, narrow ? 13.5 : 10.1, narrow ? 7.6 : 5.8);
    camera.lookAt(0, 0, 0.75);
    camera.updateMatrixWorld();
    clock.current += Math.min(dt, 0.05);
    const time = clock.current;
    let moving = false;
    let pulse = 0;
    for (const g of groups) {
      const target = open === g.id ? 1 : 0;
      const cur = prog.current[g.id];
      const speed = g.id === "support" ? 4.2 : g.id === "order" ? 5 : 6;
      const next = reduced ? target : cur + (target - cur) * (1 - Math.exp(-Math.min(dt, 0.05) * speed));
      prog.current[g.id] = Math.abs(next - target) < 0.002 ? target : next;
      if (prog.current[g.id] !== target) moving = true;
      const p = prog.current[g.id];
      const gp = GROUP_POS[g.id];
      const gObj = scene.getObjectByName(`g-${g.id}`);
      if (gObj) gObj.position.y = 0.06 * p; // the open group lifts slightly; its stem line lights up
      place(labels.current.get(g.id), gp, GROUP_SIZE.w, GROUP_SIZE.t + 0.05, 1);
      const cap = labels.current.get(`cap-${g.id}`);
      if (cap) { tmp.set(gp.x, GROUP_SIZE.t, gp.z - GROUP_SIZE.d * 0.62).project(camera);
        cap.style.transform = `translate(${((tmp.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((-tmp.y * 0.5 + 0.5) * size.height).toFixed(1)}px) translate(-50%, -100%)`;
        cap.style.opacity = p.toFixed(3); }
      const n = g.items.length;
      g.items.forEach((id, i) => {
        const to = MOD_POS.get(id)!;
        let local: number, e: number, y = 0, rot = 0, sc: number;
        const at = tmp.copy(gp);
        if (g.id === "events") {
          local = Math.max(0, Math.min(1, p * 1.6 - (i / n) * 0.6)); e = ease(local);
          at.lerp(to, e); y = Math.sin(Math.PI * e) * 0.9; rot = (1 - e) * 2.6; sc = 0.4 + 0.6 * e;
        } else if (g.id === "support") {
          local = Math.max(0, Math.min(1, p * n - i)); e = local <= 0 ? 0 : Math.min(1.08, backOut(local));
          at.lerp(to, e); sc = 0.6 + 0.4 * Math.min(1, e);
        } else {
          local = Math.max(0, Math.min(1, p * 1.35 - i * 0.18)); e = ease(local);
          at.copy(to); y = -0.95 * (1 - e); sc = 0.35 + 0.65 * e;
        }
        const vis = Math.min(1, Math.max(0, local * 1.4));
        const obj = scene.getObjectByName(`m-${id}`);
        const on = selected === id;
        if (obj) {
          obj.position.set(at.x, y + (on ? 0.08 : 0), at.z);
          obj.rotation.y = rot;
          obj.scale.set(sc, g.id === "order" ? Math.max(0.05, e) : sc, sc);
          obj.visible = vis > 0.01;
          const mesh = obj.children[0] as THREE.Mesh;
          const [face, side] = mesh.material as [THREE.MeshPhysicalMaterial, THREE.MeshPhysicalMaterial];
          face.opacity = side.opacity = vis;
          // Selected: its fracture side lightens; the polished face and the label stay readable.
          side.emissive.copy(on ? glass.accent : glass.none).multiplyScalar(on ? 0.28 : 0);
        }
        const line = lines.get(id)!;
        const attr = line.getAttribute("position") as THREE.BufferAttribute;
        const lineE = g.id === "order" ? ease(Math.max(0, Math.min(1, local * 1.6 - 0.3))) : Math.min(1, e);
        const end = tmp2.copy(gp).lerp(to, lineE);
        attr.setXYZ(1, end.x, 0.02, end.z); attr.needsUpdate = true;
        place(labels.current.get(id), at.clone().setY(0), MOD_SIZE.w * sc, MOD_SIZE.t + y + (on ? 0.14 : 0.05), vis);
        // Light pulse: centre → group → module, looping while the branch is fully open.
        const pm = pulses.current[pulse++];
        if (pm) {
          const show = !reduced && p > 0.98;
          pm.visible = show;
          if (show) {
            const rate = g.id === "events" ? 0.9 : g.id === "support" ? 0.5 : 0.35;
            const u = (time * rate + (g.id === "support" ? i / n : i * 0.37)) % 1;
            if (u < 0.35) pm.position.copy(gp).multiplyScalar(u / 0.35);
            else pm.position.copy(gp).lerp(to, (u - 0.35) / 0.65);
            pm.position.y = 0.06;
            const k = 1 - Math.abs(u - 0.5) * 1.4;
            pm.scale.setScalar(0.6 + 0.6 * Math.max(0, k));
          }
        }
      });
    }
    for (let k = pulse; k < pulses.current.length; k++) { const pm = pulses.current[k]; if (pm) pm.visible = false; }
    // Halo under the selected module.
    const h = halo.current;
    if (h) {
      const sel = selected ? scene.getObjectByName(`m-${selected}`) : null;
      h.visible = !!sel && sel.visible;
      if (sel) { h.position.set(sel.position.x, 0.015, sel.position.z); const pz = reduced ? 1 : 1 + Math.sin(time * 3) * 0.05; h.scale.set(pz, pz * 0.48, 1); }
    }
    const dze = labels.current.get("dze");
    if (dze) { tmp.set(0, 1.15, 0.05).project(camera); dze.style.transform = `translate(${((tmp.x * 0.5 + 0.5) * size.width).toFixed(1)}px, ${((-tmp.y * 0.5 + 0.5) * size.height).toFixed(1)}px) translate(-50%, -50%)`; }
    // Keep drawing while something moves, or while an open branch is pulsing and the map is on screen.
    if (moving || (!reduced && open && visible.current) || (!reduced && selected && visible.current)) invalidate();
  });
  const lineColor = tokens.kind === "dark" ? tokens.edge : "#8B93A1";
  return (
    <>
      <ambientLight intensity={0.08} />
      {/* One narrow light from the side: it draws the silver edge along the top of the glass. */}
      <spotLight position={[-7, 6, 3]} angle={0.5} penumbra={0.6} intensity={260} distance={30} color="#FFFFFF" />
      <directionalLight position={[5, 3, -2]} intensity={0.35} color={tokens.sheen} />
      {/* The scene's own ground: a polished black stone table that softly mirrors the studio lights. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0.6]}>
        <circleGeometry args={[9, 64]} />
        <meshPhysicalMaterial color="#020203" roughness={0.55} metalness={0} clearcoat={0.5} clearcoatRoughness={0.4} envMapIntensity={0.05} />
      </mesh>
      {Array.from({ length: 8 }, (_, k) => (
        <mesh key={`p-${k}`} ref={(m) => { if (m) pulses.current[k] = m; }} visible={false}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshBasicMaterial color={new THREE.Color(tokens.accent).multiplyScalar(1.6)} toneMapped={false} />
        </mesh>
      ))}
      <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[1.08, 1.13, 64]} />
        <meshBasicMaterial color={tokens.accent} transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      <group position={[0, 0, 0.05]} rotation={[0, 0.4, 0]}>
        <mesh geometry={emblem} material={[glass.face, glass.side]} />
      </group>
      {groups.map((g) => (
        <lineSegments key={`s-${g.id}`} geometry={lines.get(`stem-${g.id}`)}>
          <lineBasicMaterial color={open === g.id ? tokens.accent : lineColor} transparent opacity={open === g.id ? 0.9 : 0.5} />
        </lineSegments>
      ))}
      {groups.flatMap((g) => g.items).map((id) => (
        <lineSegments key={`l-${id}`} geometry={lines.get(id)}>
          <lineBasicMaterial color={selected === id ? tokens.accent : lineColor} transparent opacity={selected === id ? 1 : 0.6} />
        </lineSegments>
      ))}
      {groups.map((g) => <Plate key={g.id} name={`g-${g.id}`} size={GROUP_SIZE} pos={GROUP_POS[g.id]} glass={glass} />)}
      {groups.flatMap((g) => g.items).map((id) => <Plate key={id} name={`m-${id}`} size={MOD_SIZE} pos={GROUP_POS[groups.find((g) => g.items.includes(id))!.id]} glass={glass} />)}
    </>
  );
}

export default function MapScene(props: Props) {
  const { open, selected, onGroup, onModule, labels, lang } = props;
  const x = MAP_TX[lang];
  return (
    <div className="mscene">
      <Canvas frameloop="demand" dpr={[1, 1.75]} gl={{ antialias: true, powerPreference: "low-power", alpha: true }}
        camera={{ position: [0, 7.9, 7.1], fov: 42, near: 0.1, far: 80 }} aria-hidden="true"
        onCreated={({ gl }) => { gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); props.onLost(); }, { once: true }); }}>
        <Scene {...props} />
      </Canvas>
      <span className="mscene__dze" aria-hidden="true" ref={(el) => { if (el) labels.current.set("dze", el as unknown as HTMLButtonElement); }}>DZE</span>
      <div className="mscene__labels">
        {groups.map((g) => (
          <button key={g.id} ref={(el) => { if (el) labels.current.set(g.id, el); else labels.current.delete(g.id); }} type="button"
            className="mlabel mlabel--group" aria-expanded={open === g.id} onClick={() => onGroup(g.id)}>
            {g.name[lang]}<span className="sr-only">, {open === g.id ? x.expanded : x.collapsed}</span>
          </button>
        ))}
        {groups.map((g) => (
          <span key={`cap-${g.id}`} className="mcap" aria-hidden="true" ref={(el) => { if (el) labels.current.set(`cap-${g.id}`, el as unknown as HTMLButtonElement); }}>{g.caption[lang]}</span>
        ))}
        {groups.map((g) => g.items.map((id) => (
          <button key={id} ref={(el) => { if (el) labels.current.set(id, el); else labels.current.delete(id); }} type="button"
            className="mlabel mlabel--module" aria-pressed={selected === id} inert={open !== g.id} style={{ visibility: "hidden" }}
            onClick={() => onModule(selected === id ? null : id)}>
            {moduleById[id].short[lang]}
          </button>
        )))}
      </div>
    </div>
  );
}
