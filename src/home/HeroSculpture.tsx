import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { busyLeft, inputBusy, makeGlass, plateGeometry, studio } from "../three/obsidian";

/*
 * Three asymmetric plates of black volcanic glass, set apart in depth with gaps and shadows between the layers.
 * Their fractured edges curve in smooth conchoidal arcs; the top edges catch a cold silver light from above and a
 * faint warm glow comes from below. The whole object leans a little towards the cursor and eases back to rest.
 */
const PLATES: { w: number; h: number; t: number; pos: [number, number, number]; rot: [number, number, number]; seed: string }[] = [
  { w: 2.9, h: 4.0, t: 0.34, pos: [0.85, 0.45, -1.8], rot: [0.06, -0.38, 0.16], seed: "plate-back" },
  { w: 2.4, h: 3.3, t: 0.3, pos: [-0.6, -0.05, -0.4], rot: [-0.05, -0.12, -0.09], seed: "plate-mid" },
  { w: 1.9, h: 2.5, t: 0.28, pos: [1.4, -0.9, 0.95], rot: [0.1, -0.46, 0.24], seed: "plate-front" },
];

function Plates({ onReady, still }: { onReady: () => void; still: boolean }) {
  const { gl, scene, invalidate, size } = useThree();
  const group = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0 });
  const glass = useMemo(() => makeGlass(), []);
  const geos = useMemo(() => PLATES.map((p) => plateGeometry(p.w, p.h, p.t, p.seed)), []);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(studio("hero"), 0.02).texture;
    scene.environment = env;
    invalidate();
    const r = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => { cancelAnimationFrame(r); scene.environment = null; env.dispose(); pmrem.dispose(); };
  }, [gl, scene, invalidate, onReady]);
  useEffect(() => () => { geos.forEach((g) => g.dispose()); glass.face.dispose(); glass.side.dispose(); }, [geos, glass]);

  // Lean towards the cursor while it is over the hero; ease back to rest when it leaves.
  useEffect(() => {
    if (still) return;
    const host = gl.domElement.closest(".hero") as HTMLElement | null;
    if (!host) return;
    let onScreen = true;
    const io = new IntersectionObserver(([en]) => { onScreen = !!en?.isIntersecting; });
    io.observe(gl.domElement);
    const move = (e: PointerEvent) => {
      if (!onScreen || document.body.style.overflow === "hidden") return; // off screen or a panel is open
      const r = gl.domElement.getBoundingClientRect();
      const nx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 2;
      const ny = ((e.clientY - (r.top + r.height / 2)) / r.height) * 2;
      target.current = { x: Math.max(-1, Math.min(1, ny)) * 0.09, y: Math.max(-1, Math.min(1, nx)) * 0.16 };
      invalidate();
    };
    const leave = () => { target.current = { x: 0, y: 0 }; invalidate(); };
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerleave", leave);
    return () => { io.disconnect(); host.removeEventListener("pointermove", move); host.removeEventListener("pointerleave", leave); };
  }, [gl, invalidate, still]);

  useFrame((state, dt) => {
    const g = group.current;
    if (!g) return;
    if (inputBusy()) { window.setTimeout(invalidate, busyLeft() + 16); return; }
    const k = 1 - Math.exp(-Math.min(dt, 0.05) * 4);
    g.rotation.x += (target.current.x - g.rotation.x) * k;
    g.rotation.y += (target.current.y - g.rotation.y) * k;
    const narrow = size.width / size.height < 0.95;
    state.camera.position.set(0, 0.1, narrow ? 11.5 : 10.2);
    state.camera.lookAt(0.45, -0.05, 0);
    if (Math.abs(target.current.x - g.rotation.x) > 0.0005 || Math.abs(target.current.y - g.rotation.y) > 0.0005) invalidate();
  });

  return (
    <group ref={group}>
      {PLATES.map((p, i) => (
        <group key={p.seed} position={p.pos} rotation={p.rot}>
          <mesh geometry={geos[i]} material={[glass.face, glass.side]} castShadow receiveShadow />
        </group>
      ))}
    </group>
  );
}

export default function HeroSculpture({ onReady, still }: { onReady: () => void; still: boolean }) {
  return (
    <Canvas className="sculpt__canvas" frameloop="demand" shadows={{ type: THREE.PCFShadowMap }} dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power", preserveDrawingBuffer: false }}
      camera={{ position: [0, 0.1, 9], fov: 30, near: 0.1, far: 60 }} aria-hidden="true">
      <ambientLight intensity={0.05} />
      {/* Cold silver key light from above-left: it draws the bright line along the top edges and casts the layer shadows. */}
      <directionalLight position={[-3, 7, 5]} intensity={4} color="#E8EEF6" castShadow
        shadow-mapSize={[512, 512]} shadow-bias={-0.0004} shadow-normalBias={0.03}
        shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={5} shadow-camera-bottom={-5} />
      {/* Back light: a thin rim on every plate, so the layers separate from each other and from the page. */}
      <spotLight position={[1, 5, -6]} angle={0.6} penumbra={0.8} intensity={160} color="#C9D3E0" distance={22} />
      {/* A faint warm glow from below. */}
      <pointLight position={[0.5, -4.2, 2.2]} intensity={14} distance={9} color="#FF9A52" />
      <Plates onReady={onReady} still={still} />
    </Canvas>
  );
}
