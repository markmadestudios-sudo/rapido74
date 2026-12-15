"use client";

import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from "@react-three/fiber";
import { Suspense, useEffect, useMemo, useRef } from "react";
import type { PartId } from "@/lib/parts";
import { closedPose, fixPieces, openPose, pieceDir, poseForStep, sysDir, ZERO, type Pose } from "@/lib/story";

const ACCENT = new THREE.Color("#4f86ff");
const FOV = 28;
const ease = (dt: number, speed: number) => 1 - Math.exp(-Math.min(dt, 0.1) * speed);

export type CarProps = {
  open: boolean;
  selected: PartId | null;
  step: number;
  onOpen: () => void;
  onSelect: (id: PartId) => void;
  onReady: () => void;
  active: boolean;
};

/** Photo studio made of light panels: this is what the paint and chrome reflect. Nothing to download. */
function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const s = new THREE.Scene();
    // the room: dark floor, a bright band at the horizon, dim ceiling. That band is what draws the car's shape.
    s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 48), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec3 d; void main(){ float y = normalize(d).y; vec3 c = mix(vec3(.012,.016,.028), vec3(.50,.56,.68), smoothstep(-.06,.05,y)); c = mix(c, vec3(.085,.105,.16), smoothstep(.04,.42,y)); gl_FragColor = vec4(c, 1.0); }",
    })));
    const panel = (w: number, h: number, p: [number, number, number], power: number, color = "#ffffff") => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide, toneMapped: false }));
      m.position.set(...p);
      m.lookAt(0, 0.6, 0);
      s.add(m);
    };
    panel(11, 1.8, [0, 7, 1.2], 11); // long softbox over the roof
    panel(13, 0.55, [0, 4.2, 8.5], 12, "#f4f7ff"); // strip that runs along the shoulder line
    panel(13, 0.45, [0, 3.6, -8.5], 9, "#dfe9ff");
    panel(2.2, 3.6, [9, 3.4, 5], 6);
    panel(1.6, 3, [9.5, 2.6, -5], 3.5, "#dfe9ff");
    panel(4, 0.7, [-9.5, 3.4, 0], 8, "#e6eeff");
    const pmrem = new THREE.PMREMGenerator(gl);
    const rt = pmrem.fromScene(s, 0.012, 0.1, 100, { size: 512 });
    scene.environment = rt.texture;
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
      s.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
    };
  }, [gl, scene]);
  return null;
}

/** Finishing touches the file format cannot carry. */
function tune(m: THREE.MeshPhysicalMaterial) {
  if (m.userData.tuned) return;
  m.userData.tuned = true;
  if (m.name === "R74_paint") {
    m.clearcoatRoughness = 0.02;
    // the inside of a car body is dark, not glossy white
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>", "if (!gl_FrontFacing) outgoingLight *= 0.05;\n#include <opaque_fragment>"); };
  }
  if (m.name === "R74_glass") { m.opacity = 0.72; m.envMapIntensity = 1.5; }
  if (m.name === "R74_lens") { m.opacity = 0.2; m.envMapIntensity = 1.6; m.depthWrite = false; }
}

type Piece = { node: THREE.Object3D; base: THREE.Vector3; sys: PartId; side: number; rear: boolean; move: [number, number, number]; glow: THREE.MeshStandardMaterial[] };

function Car({ open, selected, step, onOpen, onSelect, onReady }: CarProps) {
  const gltf = useLoader(GLTFLoader, "/car.glb", (l) => { l.setMeshoptDecoder(MeshoptDecoder); });
  const { camera, gl, size, setDpr } = useThree();
  const root = useRef<THREE.Group>(null!);
  const shadow = useRef<THREE.MeshBasicMaterial>(null!);

  const { scene, pieces, shell } = useMemo(() => {
    const scene = gltf.scene.clone(true);
    scene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshPhysicalMaterial | undefined;
      if (m) tune(m);
    });
    const pieces: Piece[] = [];
    let shell: THREE.Object3D | null = null;
    for (const node of [...scene.children]) {
      const [sys, inst, piece] = node.name.split("__");
      if (sys === "shell") { shell = node; continue; }
      const key = `${sys}/${piece}`;
      const glow: THREE.MeshStandardMaterial[] = [];
      if (fixPieces.has(key)) node.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.isMesh) { const c = (m.material as THREE.MeshStandardMaterial).clone(); m.material = c; c.userData.e = c.emissive.clone(); c.userData.i = c.emissiveIntensity; glow.push(c); }
      });
      pieces.push({ node, base: node.position.clone(), sys: sys as PartId, side: inst.endsWith("L") ? -1 : 1, rear: inst === "R", move: pieceDir[key] ?? [0, 0, 0], glow });
    }
    return { scene, pieces, shell: shell as THREE.Object3D | null };
  }, [gltf]);

  useEffect(() => onReady(), [onReady]);

  // Drag to spin. Vertical swipes are left alone so the page keeps scrolling.
  const drag = useRef({ on: false, x: 0, yaw: 0, vel: 0 });
  useEffect(() => {
    const el = gl.domElement, d = drag.current;
    const down = (e: PointerEvent) => { d.on = true; d.x = e.clientX; d.vel = 0; };
    const move = (e: PointerEvent) => { if (!d.on) return; const dx = (e.clientX - d.x) * 0.009; d.x = e.clientX; d.yaw += dx; d.vel = dx; };
    const up = () => { d.on = false; };
    el.addEventListener("pointerdown", down);
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => { el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); };
  }, [gl]);
  // opening, closing or picking a part starts again from the best angle
  const home = useRef(false);
  useEffect(() => { home.current = true; }, [open, selected]);
  const still = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);

  const cur = useRef<Pose & { ox: number; oy: number }>({ ...structuredClone(closedPose), ox: 0, oy: 0 });
  const perf = useRef({ t: 0, n: 0, level: 0 });

  useFrame(({ clock }, dt) => {
    const c = cur.current, f = ease(dt, 6), d = drag.current;
    const goal = selected ? poseForStep(selected, step) : open ? openPose : closedPose;
    const go = (a: number, b: number) => a + (b - a) * f;

    c.yaw = go(c.yaw, goal.yaw); c.pitch = go(c.pitch, goal.pitch); c.span = go(c.span, goal.span); c.lift = go(c.lift, goal.lift); c.raise = go(c.raise, goal.raise);
    c.focus = [go(c.focus[0], goal.focus[0]), go(c.focus[1], goal.focus[1]), go(c.focus[2], goal.focus[2])];

    for (const p of pieces) {
      const s = (c.sys[p.sys] ??= { ...ZERO });
      const k = sysDir[p.sys], fx = p.sys === "luces" && p.rear ? -1 : 1;
      const x = (k[0] * s.out + p.move[0] * s.spread) * fx;
      const y = k[1] * s.out + p.move[1] * s.spread + (p.sys === "luces" ? c.lift : 0);
      const z = (k[2] * s.out + p.move[2] * s.spread) * p.side;
      p.node.position.set(p.base.x + x, p.base.y + y, p.base.z + z);
      if (p.glow.length) {
        const g = s.glow * (0.5 + 0.3 * Math.sin(clock.elapsedTime * 3.5));
        for (const m of p.glow) { m.emissive.copy(m.userData.e).lerp(ACCENT, Math.min(s.glow * 2, 1)); m.emissiveIntensity = THREE.MathUtils.lerp(m.userData.i, 1, Math.min(s.glow * 2, 1)) * (s.glow > 0.01 ? Math.max(g, 0.05) : 1); }
      }
    }
    for (const id in c.sys) {
      const s = c.sys[id as PartId]!, g = goal.sys[id as PartId] ?? ZERO;
      s.out = go(s.out, g.out); s.spread = go(s.spread, g.spread); s.glow = go(s.glow, g.glow);
    }
    if (shell) shell.position.y = shellY.current + c.lift;
    root.current.position.y = c.raise;
    shadow.current.opacity = 1 - Math.min(c.raise * 0.7 + c.lift * 0.15, 0.75);

    // the finger's spin coasts, then eases home when the view changes
    if (d.on) home.current = false;
    else {
      d.yaw += d.vel * Math.min(dt * 60, 3);
      d.vel *= Math.pow(0.03, Math.min(dt, 0.1));
      if (home.current) d.yaw += (Math.round(d.yaw / (Math.PI * 2)) * Math.PI * 2 - d.yaw) * ease(dt, 4);
    }

    // frame the car inside the part of the screen the text leaves free
    const wide = size.width >= 900;
    const ox = wide ? (selected ? 0.13 : -0.2) : 0;
    const oy = wide ? 0.02 : selected ? 0.2 : open ? 0.14 : -0.23;
    c.ox = go(c.ox, ox); c.oy = go(c.oy, oy);
    const t = 2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)), w = wide ? 0.57 : 0.98, h = wide ? 0.82 : 0.52;
    const span = wide ? c.span * (c.span < 4.5 ? 1.3 : 1) : c.span; // close-ups need more air beside the text
    const dist = Math.max(span / (t * (size.width / size.height) * w), (span * 0.5) / (t * h));
    const sway = still || open || selected ? 0 : Math.sin(clock.elapsedTime * 0.35) * 0.1;
    const yaw = c.yaw - d.yaw + sway, cp = Math.cos(c.pitch);
    camera.position.set(c.focus[0] + dist * cp * Math.cos(yaw), Math.max(c.focus[1] + dist * Math.sin(c.pitch), 0.12), c.focus[2] + dist * cp * Math.sin(yaw));
    camera.lookAt(c.focus[0], c.focus[1], c.focus[2]);
    (camera as THREE.PerspectiveCamera).setViewOffset(size.width, size.height, c.ox * size.width, c.oy * size.height, size.width, size.height);

    // slow phone? draw fewer pixels rather than fewer frames
    const q = perf.current;
    if (dt < 0.2) { q.t += dt; q.n++; }
    if (q.n >= 45) { if (q.t / q.n > 1 / 32 && q.level < 2) setDpr([1, 0.75][q.level++]); q.t = q.n = 0; }
  });

  const shellY = useRef(shell ? shell.position.y : 0);

  const tap = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 8) return; // a drag, not a tap
    e.stopPropagation();
    if (!open && !selected) return onOpen();
    let o: THREE.Object3D | null = e.object;
    while (o && !o.name.includes("__")) o = o.parent;
    const sys = o?.name.split("__")[0];
    // a tap on the bodywork opens whatever sits underneath it
    onSelect(sys && sys !== "shell" ? (sys as PartId) : e.point.x > 0.8 ? "motor" : e.point.x < -1.7 ? "escape" : "interior");
  };

  const blob = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 288;
    const g = c.getContext("2d")!;
    const patch = (blur: number, a: number, x: number, y: number, w: number, h: number) => { g.filter = `blur(${blur}px)`; g.fillStyle = `rgba(2,4,14,${a})`; g.beginPath(); g.roundRect(x, y, w, h, 18); g.fill(); };
    patch(26, 0.75, 84, 74, 344, 140); // wide and soft
    patch(9, 0.8, 92, 86, 328, 116); // tight, right under the sills
    for (const x of [129, 349]) for (const y of [72, 194]) patch(4, 0.95, x, y, 42, 22); // where the tyres touch
    return new THREE.CanvasTexture(c);
  }, []);

  return (
    <>
      <group ref={root}><primitive object={scene} onClick={tap} /></group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.05, 0.003, 0]}>
        <planeGeometry args={[6.4, 3.6]} />
        <meshBasicMaterial ref={shadow} map={blob} transparent depthWrite={false} />
      </mesh>
    </>
  );
}

export default function Car3D(props: CarProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={props.active ? "always" : "never"}
      camera={{ fov: FOV, near: 0.1, far: 80 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1 }}
      style={{ touchAction: "pan-y" }}
      aria-label="Coche en 3D. Arrastra para girarlo, toca para verlo por piezas."
      role="img"
    >
      <Studio />
      <directionalLight position={[4, 7, 5]} intensity={0.55} />
      <Suspense fallback={null}><Car {...props} /></Suspense>
    </Canvas>
  );
}
