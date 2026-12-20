import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { moduleById, type ModuleId } from "../data/modules";
import { groups, type GroupId } from "../data/groups";
import type { Tokens } from "../theme/ThemeProvider";
import { MAP_TX } from "./ModuleMap";
import { busyLeft, inputBusy, shardGeometry, studio } from "../three/obsidian";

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
  support: [[2.4, -0.55], [4.45, -0.55], [2.4, 0.4], [4.45, 0.4], [2.4, 1.35], [4.45, 1.35]],
  order: [[-2.3, 3.25], [0, 3.45], [2.3, 3.25]],
};
const MOD_POS = new Map<ModuleId, THREE.Vector3>();
for (const g of groups) g.items.forEach((id, i) => { const [x, z] = SLOTS[g.id][i]!; MOD_POS.set(id, new THREE.Vector3(x, 0, z)); });

/** Obsidian: black glass (n≈1.49), mirror-smooth facets with a faint silver sheen, a slightly duller fracture. */
function useGlass(tokens: Tokens) {
  // Materials are created once: a palette change only recolours the accent, so no shader has to recompile.
  const glass = useMemo(() => {
    const face = new THREE.MeshPhysicalMaterial({ color: "#010102", roughness: 0.04, metalness: 0, ior: 1.49, clearcoat: 1, clearcoatRoughness: 0.02,
      envMapIntensity: 1, flatShading: false, transparent: true });
    const side = new THREE.MeshPhysicalMaterial({ color: "#030305", roughness: 0.16, metalness: 0, ior: 1.49, clearcoat: 0.7, clearcoatRoughness: 0.1,
      envMapIntensity: 0.7, flatShading: true, transparent: true });
    return { face, side, accent: new THREE.Color("#C9D3DF"), none: new THREE.Color("#000000") };
  }, []);
  glass.accent.set(tokens.accent);
  return glass;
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
    // While something moves keep drawing every frame; pulses only need ~30 fps; a fresh press always goes first.
    if (inputBusy()) window.setTimeout(invalidate, busyLeft() + 16);
    else if (moving) invalidate();
    else if (!reduced && visible.current && (open || selected)) window.setTimeout(invalidate, 33);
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
