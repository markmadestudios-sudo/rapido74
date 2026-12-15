"use client";

import * as THREE from "three";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { PartId } from "@/lib/parts";

type V3 = [number, number, number];
type Ctl = { selected: PartId | null; step: number; all: boolean; onSelect: (id: PartId) => void };
const CtlCtx = createContext<Ctl>(null!);
type SysState = { spread: { current: number }; fix: { current: number } };
const SysCtx = createContext<SysState>(null!);

// Brand hue 255 for the accent; the car itself is white like the brief.
const ACCENT = "#6f9bff";
const k = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);

/** One tappable system (engine, brakes...). Moves away from the body and spreads its pieces. */
function Sys({ id, at, dir, dist, children }: { id: PartId; at: V3; dir: V3; dist: number; children: ReactNode }) {
  const { selected, step, all, onSelect } = useContext(CtlCtx);
  const g = useRef<THREE.Group>(null!);
  const amount = useRef(0);
  const state = useRef<SysState>({ spread: { current: 0 }, fix: { current: 0 } }).current;
  const [hover, setHover] = useState(false);

  useFrame((_, dt) => {
    const isSel = selected === id;
    let amt = all ? 1 : 0;
    let sp = all ? 0.35 : 0;
    let fx = 0;
    if (selected) {
      if (isSel) {
        amt = [0.9, 1.3, 1.3, 0.45][step] ?? 0.9;
        sp = [0.35, 1, 1, 0][step] ?? 0;
        fx = [0, 0, 1, 0.55][step] ?? 0;
      } else amt = 0.5;
    }
    const f = k(dt, 5);
    amount.current += (amt - amount.current) * f;
    state.spread.current += (sp - state.spread.current) * f;
    state.fix.current += (fx - state.fix.current) * f;
    const a = amount.current * dist;
    g.current.position.set(at[0] + dir[0] * a, at[1] + dir[1] * a, at[2] + dir[2] * a);
    const s = 1 + (hover ? 0.04 : 0);
    g.current.scale.setScalar(g.current.scale.x + (s - g.current.scale.x) * f);
  });

  return (
    <SysCtx.Provider value={state}>
      <group
        ref={g}
        onClick={(e: ThreeEvent<MouseEvent>) => {
          if (e.delta > 8) return; // it was a drag, not a tap
          e.stopPropagation();
          onSelect(id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "";
        }}
      >
        {children}
      </group>
    </SysCtx.Provider>
  );
}

/** A sub-piece that slides out when its system is opened. `fix` marks the piece being replaced. */
function Piece({ pos = [0, 0, 0], spread = [0, 0, 0], fix = false, children }: { pos?: V3; spread?: V3; fix?: boolean; children: ReactNode }) {
  const s = useContext(SysCtx);
  const g = useRef<THREE.Group>(null!);
  const mats = useRef<THREE.MeshStandardMaterial[]>([]);
  useFrame(({ clock }) => {
    const p = s.spread.current;
    g.current.position.set(pos[0] + spread[0] * p, pos[1] + spread[1] * p, pos[2] + spread[2] * p);
    if (fix) {
      if (!mats.current.length) g.current.traverse((o) => { if ((o as THREE.Mesh).isMesh) mats.current.push(((o as THREE.Mesh).material as THREE.MeshStandardMaterial)); });
      const glow = s.fix.current * (0.55 + 0.45 * Math.sin(clock.elapsedTime * 5));
      for (const m of mats.current) {
        m.emissive.set(ACCENT);
        m.emissiveIntensity = glow;
      }
    }
  });
  return <group ref={g}>{children}</group>;
}

const steel = { color: "#9aa3b5", metalness: 0.85, roughness: 0.35 };
const dark = { color: "#1b2233", metalness: 0.4, roughness: 0.6 };

function Wheel({ at, side }: { at: V3; side: 1 | -1 }) {
  const spokes = [0, 1, 2, 3, 4];
  return (
    <Sys id="neumaticos" at={at} dir={[0, 0, side]} dist={1.1}>
      <Piece>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.4, 0.4, 0.28, 40]} />
          <meshStandardMaterial color="#0d1018" roughness={0.95} />
        </mesh>
      </Piece>
      <Piece spread={[0, 0, side * 0.4]} fix>
        <group position={[0, 0, side * 0.145]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.31, 0.31, 0.03, 36]} />
            <meshStandardMaterial {...steel} color="#cdd4e2" />
          </mesh>
          {spokes.map((i) => (
            <mesh key={i} rotation={[0, 0, (i / 5) * Math.PI * 2]} position={[0, 0, side * 0.02]}>
              <boxGeometry args={[0.6, 0.07, 0.03]} />
              <meshStandardMaterial {...steel} color="#eef2fb" />
            </mesh>
          ))}
        </group>
      </Piece>
      <Piece spread={[0, 0, side * 0.7]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, side * 0.17]}>
          <cylinderGeometry args={[0.07, 0.07, 0.06, 12]} />
          <meshStandardMaterial {...dark} color="#3a4560" />
        </mesh>
      </Piece>
    </Sys>
  );
}

function Brake({ at, side }: { at: V3; side: 1 | -1 }) {
  return (
    <Sys id="frenos" at={at} dir={[0, 0.2, side]} dist={0.7}>
      <Piece spread={[0, 0, side * -0.1]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.3, 0.3, 0.04, 36]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      </Piece>
      <Piece pos={[0.17, 0.12, 0]} spread={[0.3, 0.4, side * 0.2]} fix>
        <mesh>
          <boxGeometry args={[0.22, 0.14, 0.16]} />
          <meshStandardMaterial color="#d6453d" roughness={0.5} />
        </mesh>
      </Piece>
      <Piece pos={[0.17, 0.12, 0]} spread={[0.3, 0.8, side * 0.45]}>
        <mesh>
          <boxGeometry args={[0.14, 0.08, 0.03]} />
          <meshStandardMaterial {...dark} />
        </mesh>
      </Piece>
    </Sys>
  );
}

function Strut({ at }: { at: V3 }) {
  const helix = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * Math.PI * 2 * 5;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.09, (i / 60) * 0.5 - 0.25, Math.sin(a) * 0.09));
    }
    return new THREE.CatmullRomCurve3(pts);
  }, []);
  return (
    <Sys id="suspension" at={at} dir={[0, 1, 0]} dist={1.0}>
      <Piece spread={[0, 0.35, 0]}>
        <mesh>
          <tubeGeometry args={[helix, 120, 0.018, 6, false]} />
          <meshStandardMaterial color="#d6453d" metalness={0.5} roughness={0.4} />
        </mesh>
      </Piece>
      <Piece spread={[0, -0.2, 0]} fix>
        <mesh>
          <cylinderGeometry args={[0.035, 0.035, 0.62, 12]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      </Piece>
      <Piece pos={[0, -0.28, 0]} spread={[0, -0.45, 0]}>
        <mesh>
          <cylinderGeometry args={[0.06, 0.06, 0.18, 12]} />
          <meshStandardMaterial {...dark} />
        </mesh>
      </Piece>
    </Sys>
  );
}

function Engine() {
  const pistons = [-0.27, -0.09, 0.09, 0.27];
  return (
    <Sys id="motor" at={[1.35, 0.62, 0]} dir={[0.45, 1, 0]} dist={1.15}>
      <Piece>
        <mesh>
          <boxGeometry args={[0.9, 0.42, 0.8]} />
          <meshStandardMaterial {...dark} color="#2a3347" />
        </mesh>
      </Piece>
      <Piece pos={[0, 0.28, 0]} spread={[0, 0.5, 0]}>
        <mesh>
          <boxGeometry args={[0.86, 0.14, 0.76]} />
          <meshStandardMaterial color="#6e7b99" metalness={0.6} roughness={0.4} />
        </mesh>
      </Piece>
      {pistons.map((x, i) => (
        <Piece key={x} pos={[x * 1.3, 0.05, 0]} spread={[0, 0.95 + i * 0.12, 0]} fix={i === 1}>
          <mesh>
            <cylinderGeometry args={[0.075, 0.075, 0.26, 16]} />
            <meshStandardMaterial {...steel} color="#cfd6e4" />
          </mesh>
        </Piece>
      ))}
      <Piece pos={[0.5, 0, 0]} spread={[0.7, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.17, 0.17, 0.08, 24]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      </Piece>
      <Piece pos={[-0.15, 0.37, 0.25]} spread={[-0.25, 1.1, 0.4]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.06, 0.06, 0.6, 14]} />
          <meshStandardMaterial color="#d6453d" roughness={0.5} />
        </mesh>
      </Piece>
    </Sys>
  );
}

function Exhaust() {
  const pipe = useMemo(
    () => new THREE.CatmullRomCurve3([new THREE.Vector3(1.1, 0.12, 0.1), new THREE.Vector3(0.3, 0, -0.22), new THREE.Vector3(-0.9, 0, -0.25), new THREE.Vector3(-1.9, 0.05, -0.25)]),
    [],
  );
  return (
    <Sys id="escape" at={[0, 0.34, 0]} dir={[0, -1, 0]} dist={0.8}>
      <Piece>
        <mesh>
          <tubeGeometry args={[pipe, 60, 0.045, 10, false]} />
          <meshStandardMaterial {...steel} color="#7a8497" />
        </mesh>
      </Piece>
      <Piece pos={[0.4, -0.02, -0.22]} spread={[0, -0.25, -0.5]} fix>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.11, 0.11, 0.4, 20]} />
          <meshStandardMaterial {...steel} color="#b4a58a" />
        </mesh>
      </Piece>
      <Piece pos={[-1.5, 0, -0.25]} spread={[-0.7, -0.1, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.15, 0.15, 0.8, 20]} />
          <meshStandardMaterial {...steel} color="#8a93a6" />
        </mesh>
      </Piece>
    </Sys>
  );
}

function Battery() {
  return (
    <Sys id="bateria" at={[1.95, 0.62, 0.55]} dir={[0.5, 1, 0.6]} dist={1.2}>
      <Piece>
        <mesh>
          <boxGeometry args={[0.32, 0.24, 0.2]} />
          <meshStandardMaterial color="#1c4fd1" roughness={0.6} />
        </mesh>
      </Piece>
      <Piece pos={[-0.1, 0.15, 0.05]} spread={[0, 0.5, 0]} fix>
        <mesh>
          <cylinderGeometry args={[0.025, 0.025, 0.08, 10]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      </Piece>
      <Piece pos={[0.1, 0.15, 0.05]} spread={[0, 0.5, 0]}>
        <mesh>
          <cylinderGeometry args={[0.025, 0.025, 0.08, 10]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      </Piece>
    </Sys>
  );
}

function Lamps({ front }: { front: boolean }) {
  const x = front ? 2.34 : -2.34;
  const color = front ? "#eaf1ff" : "#ff4b4b";
  return (
    <Sys id="luces" at={[x, 0.82, 0]} dir={[front ? 1 : -1, 0.15, 0]} dist={0.9}>
      {[-0.6, 0.6].map((z) => (
        <Piece key={z} pos={[0, 0, z]} spread={[0, 0, z * 0.25]} fix={z > 0}>
          <mesh>
            <boxGeometry args={[0.08, 0.12, 0.34]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
          </mesh>
        </Piece>
      ))}
    </Sys>
  );
}

function Interior() {
  return (
    <Sys id="interior" at={[0, 0.78, 0]} dir={[0, 1, 0]} dist={1.7}>
      {[-0.4, 0.4].map((z) => (
        <Piece key={z} pos={[-0.35, 0, z]} spread={[-0.4, 0.2, z * 0.5]}>
          <mesh>
            <boxGeometry args={[0.5, 0.16, 0.42]} />
            <meshStandardMaterial color="#2a3347" roughness={0.9} />
          </mesh>
          <mesh position={[-0.2, 0.3, 0]} rotation={[0, 0, -0.25]}>
            <boxGeometry args={[0.1, 0.5, 0.4]} />
            <meshStandardMaterial color="#2a3347" roughness={0.9} />
          </mesh>
        </Piece>
      ))}
      <Piece pos={[0.62, 0.1, 0]} spread={[0.6, 0.3, 0]}>
        <mesh>
          <boxGeometry args={[0.3, 0.22, 1.3]} />
          <meshStandardMaterial color="#202838" roughness={0.8} />
        </mesh>
      </Piece>
      <Piece pos={[0.42, 0.28, 0.4]} spread={[0.3, 0.8, 0.3]}>
        <mesh rotation={[0, 0, 1]}>
          <torusGeometry args={[0.13, 0.025, 10, 28]} />
          <meshStandardMaterial {...dark} />
        </mesh>
      </Piece>
      <Piece pos={[0.7, 0.24, 0]} spread={[0.4, 1, 0]} fix>
        <mesh>
          <boxGeometry args={[0.06, 0.06, 0.4]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      </Piece>
    </Sys>
  );
}

/** Painted shell: low body with real wheel arches, dark glass cabin, thin white roof. Lifts away and turns glassy when opened. */
function Shell() {
  const { selected, all } = useContext(CtlCtx);
  const g = useRef<THREE.Group>(null!);
  const mats = useMemo(
    () => ({
      paint: new THREE.MeshStandardMaterial({ color: "#f4f6fb", roughness: 0.2, metalness: 0.2, transparent: true }),
      glass: new THREE.MeshStandardMaterial({ color: "#0a1226", roughness: 0.08, metalness: 0.8, transparent: true }),
    }),
    [],
  );
  const geo = useMemo(() => {
    const ext = (sh: THREE.Shape, depth: number, bevel: number) => {
      const e = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 14 });
      e.translate(0, 0, -depth / 2);
      return e;
    };
    const body = new THREE.Shape();
    const r = 0.48, cy = 0.38, by = 0.22;
    const dx = Math.sqrt(r * r - (cy - by) ** 2);
    const a = Math.atan2(by - cy, dx);
    body.moveTo(-2.35, by);
    for (const cx of [-1.4, 1.4]) {
      body.lineTo(cx - dx, by);
      body.absarc(cx, cy, r, Math.PI - a, a, true);
    }
    body.lineTo(2.35, by);
    body.lineTo(2.35, 0.72);
    body.bezierCurveTo(2.3, 0.9, 2.1, 1.0, 1.75, 1.03);
    body.bezierCurveTo(1.4, 1.05, 1.1, 1.06, 0.8, 1.06);
    body.lineTo(-1.5, 1.06);
    body.bezierCurveTo(-1.9, 1.06, -2.25, 1.02, -2.35, 0.88);
    body.closePath();

    const cabin = new THREE.Shape();
    cabin.moveTo(1.0, 1.0);
    cabin.bezierCurveTo(0.75, 1.28, 0.5, 1.46, 0.2, 1.52);
    cabin.lineTo(-0.85, 1.52);
    cabin.bezierCurveTo(-1.2, 1.5, -1.45, 1.25, -1.68, 1.0);
    cabin.closePath();

    const roof = new THREE.Shape();
    roof.moveTo(0.62, 1.44);
    roof.bezierCurveTo(0.45, 1.5, 0.3, 1.555, 0.1, 1.555);
    roof.lineTo(-0.85, 1.555);
    roof.bezierCurveTo(-1.0, 1.55, -1.1, 1.52, -1.16, 1.48);
    roof.lineTo(-1.1, 1.42);
    roof.bezierCurveTo(-1.0, 1.47, -0.9, 1.49, -0.85, 1.49);
    roof.lineTo(0.1, 1.49);
    roof.bezierCurveTo(0.3, 1.49, 0.45, 1.44, 0.55, 1.38);
    roof.closePath();

    return { body: ext(body, 1.6, 0.07), cabin: ext(cabin, 1.34, 0.03), roof: ext(roof, 1.4, 0.03) };
  }, []);
  const open = !!selected || all;
  useFrame((_, dt) => {
    const f = k(dt, 4);
    g.current.position.y += ((open ? 2.1 : 0) - g.current.position.y) * f;
    const o = open ? 0.2 : 1;
    mats.paint.opacity += (o - mats.paint.opacity) * f;
    mats.glass.opacity += (o - mats.glass.opacity) * f;
    mats.paint.depthWrite = mats.glass.depthWrite = mats.paint.opacity > 0.97;
  });
  return (
    <group ref={g}>
      <mesh geometry={geo.body} material={mats.paint} />
      <mesh geometry={geo.cabin} material={mats.glass} />
      <mesh geometry={geo.roof} material={mats.paint} />
      {/* dark wheel-well liners so you never see through the arches */}
      {[[1.4, 1], [1.4, -1], [-1.4, 1], [-1.4, -1]].map(([x, side], i) => (
        <mesh key={`w${i}`} rotation={[Math.PI / 2, 0, 0]} position={[x, 0.38, side * 0.64]}>
          <cylinderGeometry args={[0.47, 0.47, 0.06, 24]} />
          <meshStandardMaterial color="#05070f" />
        </mesh>
      ))}
    </group>
  );
}

function Ground() {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const g = x.createRadialGradient(64, 64, 6, 64, 64, 62);
    // eased falloff (several stops) so the shadow has no visible edge
    [[0, 0.55], [0.25, 0.42], [0.5, 0.22], [0.75, 0.06], [1, 0]].forEach(([o, a]) => g.addColorStop(o, `rgba(4,8,24,${a})`));
    x.fillStyle = g;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
      <planeGeometry args={[7.5, 4.2]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} />
    </mesh>
  );
}

/** Drag to spin (horizontal only so vertical swipes still scroll the page), with inertia and idle spin. */
function Rig({ children }: { children: ReactNode }) {
  const root = useRef<THREE.Group>(null!);
  const { gl, camera, size } = useThree();
  const vel = useRef(0.004);
  const dragging = useRef(false);
  const lastX = useRef(0);
  const idle = useRef(0);
  const reduce = useMemo(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => { dragging.current = true; lastX.current = e.clientX; idle.current = 0; };
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      const dx = e.clientX - lastX.current;
      lastX.current = e.clientX;
      root.current.rotation.y += dx * 0.011;
      vel.current = dx * 0.011;
      idle.current = 0;
    };
    const up = () => { dragging.current = false; };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  useFrame((_, dt) => {
    idle.current += dt;
    if (!dragging.current) {
      root.current.rotation.y += vel.current * Math.min(dt * 60, 3);
      vel.current *= Math.pow(0.04, dt); // inertia decay
      if (!reduce && idle.current > 2.5) vel.current += (0.004 - vel.current) * k(dt, 1.5);
    }
    // fit the car to any screen width: tall phones sit further back
    const aspect = size.width / size.height;
    const dist = Math.max(7.4, 9.4 / Math.min(aspect, 1.15));
    camera.position.set(dist * 0.62, dist * 0.3, dist * 0.72);
    camera.lookAt(0, 1.0, 0);
  });

  return <group ref={root} rotation={[0, -0.6, 0]}>{children}</group>;
}

export default function Car3D({ selected, step, all, onSelect, onPick, active = true }: { selected: PartId | null; step: number; all: boolean; onSelect: (id: PartId) => void; onPick?: () => void; active?: boolean }) {
  const ctl = useMemo(() => ({ selected, step, all, onSelect }), [selected, step, all, onSelect]);
  const wheels: [V3, 1 | -1][] = [[[1.4, 0.38, 0.76], 1], [[1.4, 0.38, -0.76], -1], [[-1.4, 0.38, 0.76], 1], [[-1.4, 0.38, -0.76], -1]];
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 32, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ touchAction: "pan-y" }}
      onPointerMissed={onPick}
      aria-label="Coche en 3D. Arrastra para girarlo y toca una pieza para ver cómo se repara."
    >
      <CtlCtx.Provider value={ctl}>
        <hemisphereLight args={["#dfe8ff", "#1a2342", 1.1]} />
        <directionalLight position={[5, 8, 4]} intensity={2.6} />
        <directionalLight position={[-6, 3, -5]} intensity={1.1} color="#9db6ff" />
        <pointLight position={[0, 1.2, 3]} intensity={6} color={ACCENT} distance={9} />
        <Rig>
          <Ground />
          <Shell />
          <Engine />
          <Exhaust />
          <Battery />
          <Interior />
          <Lamps front />
          <Lamps front={false} />
          {wheels.map(([at, side], i) => (
            <group key={i}>
              <Wheel at={at} side={side} />
              <Brake at={[at[0], at[1], side * 0.5]} side={side} />
              <Strut at={[at[0], 0.84, side * 0.55]} />
            </group>
          ))}
        </Rig>
      </CtlCtx.Provider>
    </Canvas>
  );
}
