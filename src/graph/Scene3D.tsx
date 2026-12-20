import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { moduleById, modules, type ModuleId } from "../data/modules";
import { useLang } from "../i18n/useLang";
import { Icon } from "../components/Icon";
import type { Tokens } from "../theme/ThemeProvider";

/** Two flat rings seen from above: the six main modules close in, the other nine further out. */
const INNER = modules.filter((m) => m.entry).map((m) => m.id);
const OUTER = modules.filter((m) => !m.entry).map((m) => m.id);
const POS = new Map<ModuleId, THREE.Vector3>();
INNER.forEach((id, i) => { const a = (i / INNER.length) * Math.PI * 2 + Math.PI / 2; POS.set(id, new THREE.Vector3(Math.cos(a) * 2.9, 0.15, Math.sin(a) * 2.9)); });
OUTER.forEach((id, i) => { const a = (i / OUTER.length) * Math.PI * 2 + Math.PI / 2 + Math.PI / OUTER.length; POS.set(id, new THREE.Vector3(Math.cos(a) * 4.7, -0.25, Math.sin(a) * 4.7)); });
const pos = (id: ModuleId) => POS.get(id)!.clone();

type Labels = React.MutableRefObject<Map<ModuleId, HTMLButtonElement>>;

interface Props {
  selected: ModuleId | null;
  onSelect: (id: ModuleId) => void;
  onLost: () => void;
  tokens: Tokens;
  reduced: boolean;
  active: boolean;
  yawStep: number;
}

/**
 * Soft light, a still camera, and one turn of the group towards the selected module. Frames are drawn only
 * while something moves (frameloop "demand"), and not at all while the scene is off screen.
 */
function Rig({ selected, labels, reduced, active, yawStep }: { selected: ModuleId | null; labels: Labels; reduced: boolean; active: boolean; yawStep: number }) {
  const { camera, size, invalidate, scene } = useThree();
  const group = useRef<THREE.Object3D | null>(null);
  const yaw = useRef(0.35);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => {
    if (!selected) return 0.35 + yawStep;
    const p = pos(selected);
    return -Math.atan2(p.x, p.z); // bring the module to the front
  }, [selected, yawStep]);

  useEffect(() => { group.current = scene.getObjectByName("ring") ?? null; if (active) invalidate(); }, [scene, active, invalidate, target]);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    let d = target - yaw.current;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    const step = reduced ? d : d * (1 - Math.exp(-Math.min(dt, 0.05) * 5));
    yaw.current += step;
    g.rotation.y = yaw.current;
    g.updateMatrixWorld();
    camera.position.set(0, 8.6, size.width / size.height < 1.1 ? 12 : 9.4);
    camera.lookAt(0, -0.4, 0);
    camera.updateMatrixWorld();
    for (const m of modules) {
      const el = labels.current.get(m.id);
      if (!el) continue;
      tmp.copy(pos(m.id)).applyMatrix4(g.matrixWorld);
      const depth = tmp.z; // toward camera is positive
      tmp.project(camera);
      const x = (tmp.x * 0.5 + 0.5) * size.width;
      const y = (-tmp.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%)`;
      el.style.zIndex = String(100 + Math.round(depth * 10));
      el.dataset.back = depth < -2.5 ? "1" : "0";
    }
    if (Math.abs(d) > 0.002 && active) invalidate();
  });
  return null;
}

function Glass({ tokens }: { tokens: Tokens }) {
  const geo = useMemo(() => new THREE.OctahedronGeometry(1, 0).scale(0.95, 1.25, 0.95), []);
  const rim = useMemo(() => new THREE.EdgesGeometry(geo), [geo]);
  useEffect(() => () => { geo.dispose(); rim.dispose(); }, [geo, rim]);
  return (
    <group rotation={[0.12, 0.5, 0]} scale={1.15}>
      <mesh geometry={geo}>
        <meshPhysicalMaterial color="#16181E" roughness={0.22} metalness={0.35} clearcoat={1} clearcoatRoughness={0.06} reflectivity={0.7} flatShading />
      </mesh>
      <lineSegments geometry={rim}>
        <lineBasicMaterial color={tokens.sheen} transparent opacity={0.75} />
      </lineSegments>
    </group>
  );
}

function Ring({ tokens, selected }: { tokens: Tokens; selected: ModuleId | null }) {
  const lines = useMemo(() => modules.map((m) => new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos(m.id)])), []);
  useEffect(() => () => lines.forEach((l) => l.dispose()), [lines]);
  return (
    <group name="ring">
      {modules.map((m, i) => (
        <lineSegments key={m.id} geometry={lines[i]}>
          <lineBasicMaterial color={selected === m.id ? tokens.accent : tokens.line} transparent opacity={selected === m.id ? 1 : 0.6} />
        </lineSegments>
      ))}
      {modules.map((m) => (
        <mesh key={`dot-${m.id}`} position={pos(m.id)}>
          <sphereGeometry args={[selected === m.id ? 0.09 : 0.05, 12, 8]} />
          <meshBasicMaterial color={selected === m.id ? tokens.accent : tokens.edge} />
        </mesh>
      ))}
    </group>
  );
}

export default function Scene3D(props: Props) {
  const { lang } = useLang();
  const labels = useRef(new Map<ModuleId, HTMLButtonElement>());
  const dark = props.tokens.kind === "dark";
  return (
    <div className="g3d">
      <Canvas
        frameloop="demand"
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: "low-power", alpha: true }}
        camera={{ position: [0, 6.4, 11.2], fov: 40, near: 0.1, far: 60 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); props.onLost(); }, { once: true });
        }}
        aria-hidden="true"
      >
        <ambientLight intensity={dark ? 0.5 : 0.9} />
        <hemisphereLight args={[props.tokens.sheen, props.tokens.bg, dark ? 0.6 : 0.8]} />
        <directionalLight position={[3, 5, 6]} intensity={2.4} />
        <directionalLight position={[-5, 2, -3]} intensity={1.2} color={props.tokens.sheen} />
        <pointLight position={[1.5, 3, 4]} intensity={18} distance={12} color="#FFFFFF" />
        <Glass tokens={props.tokens} />
        <Ring tokens={props.tokens} selected={props.selected} />
        <Rig selected={props.selected} labels={labels} reduced={props.reduced} active={props.active} yawStep={props.yawStep} />
      </Canvas>
      <div className="g3d__labels">
        {modules.map((m) => {
          const on = props.selected === m.id;
          return (
            <button key={m.id} ref={(el) => { if (el) labels.current.set(m.id, el); else labels.current.delete(m.id); }} type="button"
              className={`plate plate--3d ${on ? "is-on" : ""}`} aria-pressed={on} onClick={() => props.onSelect(m.id)}>
              <Icon name={moduleById[m.id].icon} size={16} /><span>{m.short[lang]}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
