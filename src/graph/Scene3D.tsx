import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { edges, moduleById, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import type { Tokens } from "../theme/ThemeProvider";
import { layout } from "./layout";

const S = 4.2; // scene scale
const MAX_YAW = 0.55, MAX_PITCH = 0.22;
const PLATE: [number, number, number] = [2.45, 0.82, 0.1];
const v3 = (id: ModuleId) => new THREE.Vector3(layout[id].x * S, layout[id].y * S * 0.8, layout[id].z * S);

type Labels = React.MutableRefObject<Map<ModuleId, HTMLButtonElement>>;
type Rot = React.MutableRefObject<{ yaw: number; pitch: number }>;

interface SceneProps {
  visible: ModuleId[];
  selected: ModuleId | null;
  onSelect: (id: ModuleId | null) => void;
  tokens: Tokens;
  lowPower: boolean;
}

/** Camera fly-to, limited rotation and DOM label projection, all in one frame loop. */
function Rig({ selected, rotation, group, labels, visible }: { selected: ModuleId | null; rotation: Rot; group: React.RefObject<THREE.Group | null>; labels: Labels; visible: ModuleId[] }) {
  const { camera, size } = useThree();
  const look = useRef(new THREE.Vector3());
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 4.5);
    const g = group.current;
    if (!g) return;
    g.rotation.y += (rotation.current.yaw - g.rotation.y) * k;
    g.rotation.x += (rotation.current.pitch - g.rotation.x) * k;
    g.updateMatrixWorld();

    const wide = size.width / size.height;
    const camTarget = new THREE.Vector3(0, 0.3, wide < 1 ? 13 : 9.8);
    const lookTarget = new THREE.Vector3();
    if (selected) {
      const p = v3(selected).applyMatrix4(g.matrixWorld);
      // Fly in and keep the node left of the card (desktop) or above it (phone).
      // Move part of the way only: close enough to feel the focus, far enough to keep neighbours in view.
      lookTarget.copy(p).multiplyScalar(0.55).add(new THREE.Vector3(wide > 1.2 ? 2.2 : 0, wide > 1.2 ? 0 : -1.6, 0));
      camTarget.set(p.x * 0.45, p.y * 0.45 + 0.2, (wide < 1 ? 11.5 : 8.2) + Math.min(0, p.z) * 0.3);
    }
    camera.position.lerp(camTarget, k);
    look.current.lerp(lookTarget, k);
    camera.lookAt(look.current);
    camera.updateMatrixWorld();

    // Pin each label button onto its plate. No React re-render per frame.
    for (const id of visible) {
      const el = labels.current.get(id);
      if (!el) continue;
      tmp.copy(v3(id)).applyMatrix4(g.matrixWorld);
      const dist = camera.position.distanceTo(tmp);
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * size.width;
      const y = (-tmp.y * 0.5 + 0.5) * size.height;
      const scale = THREE.MathUtils.clamp(9.8 / dist, 0.7, 1.3);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      el.style.zIndex = String(1000 - Math.round(dist * 10));
      el.style.visibility = tmp.z < 1 ? "visible" : "hidden";
    }
  });
  return null;
}

function Core({ tokens, still }: { tokens: Tokens; still: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const edgesGeo = useMemo(() => new THREE.EdgesGeometry(new THREE.OctahedronGeometry(1.02, 0)), []);
  useFrame((_, dt) => { if (ref.current && !still) ref.current.rotation.y += Math.min(dt, 0.05) * 0.25; });
  return (
    <group ref={ref}>
      <mesh>
        <octahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={tokens.raised} emissive={tokens.accent} emissiveIntensity={0.06} roughness={0.4} metalness={0.3} flatShading />
      </mesh>
      <lineSegments geometry={edgesGeo}>
        <lineBasicMaterial color={tokens.accent} />
      </lineSegments>
      <mesh>
        <sphereGeometry args={[0.18, 16, 12]} />
        <meshBasicMaterial color={tokens.accent} />
      </mesh>
    </group>
  );
}

function Segment({ a, b, color, dashed, opacity }: { a: THREE.Vector3; b: THREE.Vector3; color: string; dashed: boolean; opacity: number }) {
  const line = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints([a, b]);
    const mat = dashed ? new THREE.LineDashedMaterial({ dashSize: 0.22, gapSize: 0.16, transparent: true }) : new THREE.LineBasicMaterial({ transparent: true });
    const l = new THREE.Line(geo, mat);
    if (dashed) l.computeLineDistances();
    return l;
  }, [a, b, dashed]);
  useEffect(() => {
    const m = line.material as THREE.LineBasicMaterial;
    m.color.set(color); m.opacity = opacity; m.needsUpdate = true;
  }, [line, color, opacity]);
  useEffect(() => () => { line.geometry.dispose(); (line.material as THREE.Material).dispose(); }, [line]);
  return <primitive object={line} />;
}

function Plate({ id, on, dim, tokens }: { id: ModuleId; on: boolean; dim: boolean; tokens: Tokens }) {
  const pos = useMemo(() => v3(id), [id]);
  const outline = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(...PLATE)), []);
  return (
    <group position={pos}>
      <mesh>
        <boxGeometry args={PLATE} />
        <meshStandardMaterial color={on ? tokens.accentSoft : tokens.mode === "dark" ? tokens.raised : tokens.panel} roughness={0.55} metalness={tokens.mode === "dark" ? 0.15 : 0}
          transparent opacity={dim ? 0.28 : 1} depthWrite={!dim} />
      </mesh>
      <lineSegments geometry={outline}>
        <lineBasicMaterial color={on ? tokens.accent : tokens.border} transparent opacity={dim ? 0.3 : 1} />
      </lineSegments>
    </group>
  );
}

/** The selected module and its neighbours stay lit; everything else steps back. */
function focusSet(selected: ModuleId | null): Set<ModuleId> | null {
  if (!selected) return null;
  const s = new Set<ModuleId>([selected]);
  for (const e of edges) { if (e.from === selected) s.add(e.to); if (e.to === selected) s.add(e.from); }
  return s;
}

function World({ visible, selected, tokens, lowPower, rotation, labels }: SceneProps & { rotation: Rot; labels: Labels }) {
  const group = useRef<THREE.Group>(null);
  const focus = focusSet(selected);
  const set = new Set(visible);
  const origin = useMemo(() => new THREE.Vector3(), []);
  const pts = useMemo(() => Object.fromEntries(visible.map((id) => [id, v3(id)])) as Record<ModuleId, THREE.Vector3>, [visible]);
  const dark = tokens.mode === "dark";
  return (
    <>
      <ambientLight intensity={dark ? 0.9 : 2.2} />
      <directionalLight position={[3, 6, 9]} intensity={dark ? 1.8 : 1.3} />
      <directionalLight position={[-6, -3, 4]} intensity={0.35} color={tokens.accent} />
      <Rig selected={selected} rotation={rotation} group={group} labels={labels} visible={visible} />
      <group ref={group}>
        <Core tokens={tokens} still={lowPower} />
        {visible.map((id) => (
          <Segment key={`hub-${id}`} a={origin} b={pts[id]} color={selected === id ? tokens.accent : tokens.border} dashed={false} opacity={selected === id ? 1 : focus ? 0.3 : 0.9} />
        ))}
        {edges.filter((e) => set.has(e.from) && set.has(e.to)).map((e) => {
          const on = selected === e.from || selected === e.to;
          return <Segment key={`${e.from}-${e.to}`} a={pts[e.from]} b={pts[e.to]} color={on ? tokens.accent : tokens.text2} dashed={e.kind === "scenario"} opacity={on ? 1 : focus ? 0.15 : 0.55} />;
        })}
        {visible.map((id) => <Plate key={id} id={id} on={selected === id} dim={!!focus && !focus.has(id)} tokens={tokens} />)}
      </group>
    </>
  );
}

/**
 * The hero scene. Drag rotates within narrow limits so labels stay readable; a press without movement
 * still clicks the plate under it. Labels are real buttons, so keyboard and screen readers work as in 2D.
 * Rendering pauses while the scene is off screen.
 */
export default function Scene3D(props: SceneProps) {
  const { lang } = useLang();
  const wrap = useRef<HTMLDivElement>(null);
  const rotation = useRef({ yaw: -0.12, pitch: 0.06 });
  const labels = useRef(new Map<ModuleId, HTMLButtonElement>());
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [inView, setInView] = useState(true);
  const focus = focusSet(props.selected);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    suppressClick.current = false;
    drag.current = { x: e.clientX, y: e.clientY, yaw: rotation.current.yaw, pitch: rotation.current.pitch, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    if (!d.moved) { d.moved = true; wrap.current?.setPointerCapture(e.pointerId); }
    rotation.current.yaw = THREE.MathUtils.clamp(d.yaw + dx * 0.004, -MAX_YAW, MAX_YAW);
    rotation.current.pitch = THREE.MathUtils.clamp(d.pitch + dy * 0.003, -MAX_PITCH, MAX_PITCH);
  };
  const onUp = (e: React.PointerEvent) => {
    if (drag.current?.moved) { suppressClick.current = true; if (wrap.current?.hasPointerCapture(e.pointerId)) wrap.current.releasePointerCapture(e.pointerId); }
    drag.current = null;
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (suppressClick.current) { e.stopPropagation(); e.preventDefault(); suppressClick.current = false; }
  };
  // Arrow keys on the focused scene rotate it, so keyboard users get the same view.
  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== wrap.current) return;
    const r = rotation.current;
    if (e.key === "ArrowLeft") r.yaw = Math.max(-MAX_YAW, r.yaw - 0.1);
    else if (e.key === "ArrowRight") r.yaw = Math.min(MAX_YAW, r.yaw + 0.1);
    else if (e.key === "ArrowUp") r.pitch = Math.max(-MAX_PITCH, r.pitch - 0.06);
    else if (e.key === "ArrowDown") r.pitch = Math.min(MAX_PITCH, r.pitch + 0.06);
    else return;
    e.preventDefault();
  };
  const onEmptyClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).tagName === "CANVAS") props.onSelect(null);
  };

  return (
    <div ref={wrap} className="g3d" tabIndex={0} aria-label={lang === "ru" ? "3D-граф: стрелки поворачивают сцену" : "3D graph: arrow keys rotate the scene"}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onClickCapture={onClickCapture} onClick={onEmptyClick} onKeyDown={onKey}>
      <Canvas
        frameloop={inView ? "always" : "never"}
        dpr={props.lowPower ? 1 : [1, 1.75]}
        gl={{ antialias: !props.lowPower, powerPreference: "low-power", alpha: true }}
        camera={{ position: [0, 0.3, 11], fov: 42, near: 0.1, far: 60 }}
      >
        <World {...props} rotation={rotation} labels={labels} />
      </Canvas>
      <div className="g3d__labels">
        {props.visible.map((id) => {
          const on = props.selected === id;
          const dim = !!focus && !focus.has(id);
          const m = moduleById[id];
          return (
            <button key={id} ref={(el) => { if (el) labels.current.set(id, el); else labels.current.delete(id); }} type="button"
              className={`plate plate--3d ${on ? "is-on" : ""} ${dim ? "is-dim" : ""}`} aria-pressed={on} onClick={() => props.onSelect(on ? null : id)}>
              <Icon name={m.icon} size={18} />
              <span>{m.short[lang]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
