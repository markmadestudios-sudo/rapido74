import type { PartId } from "./parts";

export type V3 = [number, number, number];
/** How far each system has come apart: out = distance from the car, spread = its own pieces, glow = the part being replaced. */
export type Sys = { out: number; spread: number; glow: number };
export type Pose = {
  yaw: number; // camera around the car, 0 = head-on
  pitch: number;
  span: number; // metres of car that must fit across the free part of the screen
  focus: V3;
  lift: number; // bodywork off the chassis
  raise: number; // whole car up on the ramp
  sys: Partial<Record<PartId, Sys>>;
};
const on = (out = 1, spread = 1): Sys => ({ out, spread, glow: 0 });

const closed: Pose = { yaw: 0.66, pitch: 0.12, span: 4.7, focus: [0, 0.6, 0], lift: 0, raise: 0, sys: {} };

/** One pose per system, used by the scroll story and when a part is tapped. */
export const partPose: Record<PartId, Pose> = {
  neumaticos: { yaw: 0.62, pitch: 0.14, span: 2.5, focus: [1.45, 0.42, 1.35], lift: 0, raise: 0, sys: { neumaticos: on(0.75) } },
  frenos: { yaw: 0.42, pitch: 0.16, span: 2.5, focus: [1.45, 0.45, 1.3], lift: 0, raise: 0, sys: { neumaticos: on(1.25, 0), frenos: on() } },
  suspension: { yaw: 0.72, pitch: 0.2, span: 2.7, focus: [1.45, 0.7, 0.85], lift: 1.25, raise: 0, sys: { neumaticos: on(1.1, 0), suspension: on() } },
  motor: { yaw: 0.6, pitch: 0.34, span: 2.5, focus: [1.75, 1.0, 0], lift: 2.1, raise: 0, sys: { motor: on() } },
  escape: { yaw: 2.35, pitch: -0.04, span: 4.4, focus: [-0.6, 0.85, 0], lift: 0, raise: 0.95, sys: { escape: on(1, 0.65) } },
  bateria: { yaw: 0.75, pitch: 0.36, span: 1.7, focus: [1.05, 1.05, 0.65], lift: 2, raise: 0, sys: { bateria: on() } },
  luces: { yaw: 0.5, pitch: 0.12, span: 2.9, focus: [2.35, 0.65, 0.2], lift: 0, raise: 0, sys: { luces: on() } },
  interior: { yaw: 1.05, pitch: 0.24, span: 3.9, focus: [0, 1.3, 0], lift: 1.75, raise: 0, sys: { interior: on(0.45) } },
};

const everything: Pose = {
  yaw: 0.8, pitch: 0.2, span: 6.2, focus: [0.1, 1.3, 0], lift: 1.9, raise: 0.25,
  sys: { motor: on(1, 0.8), frenos: on(0.9, 0.7), suspension: on(0.5, 0.6), escape: on(0.45, 0.6), bateria: on(1.1, 0.5), luces: on(0.9, 0.6), neumaticos: on(1, 0.6), interior: on(0.5, 0.6) },
};

export type Chapter = { id: string; part?: PartId; title: string; text: string; pose: Pose };
export const chapters: Chapter[] = [
  { id: "inicio", title: "", text: "", pose: closed },
  { id: "frenos", part: "frenos", title: "Primero, que pare.", text: "Quitamos la rueda y medimos disco y pastillas delante de ti.", pose: partPose.frenos },
  { id: "suspension", part: "suspension", title: "Que no bote.", text: "Muelle, amortiguador, rótulas. Cambiamos solo lo que está gastado.", pose: partPose.suspension },
  { id: "motor", part: "motor", title: "El corazón, abierto.", text: "Correa, juntas, pistones. Te decimos qué falla antes de tocar nada.", pose: partPose.motor },
  { id: "interior", part: "interior", title: "Que dentro se esté bien.", text: "Aire que enfría, filtro limpio y sin olores.", pose: partPose.interior },
  { id: "escape", part: "escape", title: "Que pase la ITV.", text: "Lo subimos al elevador y buscamos la fuga.", pose: partPose.escape },
  { id: "todo", title: "Pieza a pieza.", text: "Toca cualquiera y mira cómo la reparamos.", pose: everything },
  { id: "listo", title: "Y de vuelta a la carretera.", text: "Reserva hoy. Un ruido pequeño nunca se arregla solo.", pose: { ...closed, yaw: -0.62 } },
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const PARTS = Object.keys(partPose) as PartId[];
export const ZERO: Sys = { out: 0, spread: 0, glow: 0 };

/** Pose at scroll progress 0..1. Each chapter rests for a moment, then eases into the next. */
export function poseAt(p: number): Pose {
  const f = Math.min(Math.max(p, 0), 1) * (chapters.length - 1);
  const i = Math.min(Math.floor(f), chapters.length - 2);
  const u = Math.min(Math.max((f - i - 0.2) / 0.6, 0), 1);
  const t = u * u * (3 - 2 * u);
  const a = chapters[i].pose, b = chapters[i + 1].pose;
  const sys: Pose["sys"] = {};
  for (const id of PARTS) {
    const x = a.sys[id] ?? ZERO, y = b.sys[id] ?? ZERO;
    sys[id] = { out: mix(x.out, y.out, t), spread: mix(x.spread, y.spread, t), glow: 0 };
  }
  return {
    yaw: mix(a.yaw, b.yaw, t), pitch: mix(a.pitch, b.pitch, t), span: mix(a.span, b.span, t), lift: mix(a.lift, b.lift, t), raise: mix(a.raise, b.raise, t),
    focus: [mix(a.focus[0], b.focus[0], t), mix(a.focus[1], b.focus[1], t), mix(a.focus[2], b.focus[2], t)], sys,
  };
}

/** Repair steps: look, take apart, replace (the new piece glows), put back together. */
export function poseForStep(id: PartId, step: number): Pose {
  const base = partPose[id], s = base.sys[id]!;
  const [spread, glow] = [[0.4, 0], [1, 0], [1, 1], [0, 0.4]][step] ?? [1, 0];
  return { ...base, sys: { ...base.sys, [id]: { out: s.out * (step === 3 ? 0.35 : 1), spread: s.spread * spread, glow } } };
}

/** Motion of every piece in the 3D file. z is written for the right-hand side and mirrored on the left. */
export const sysDir: Record<PartId, V3> = {
  neumaticos: [0, 0, 0.8], frenos: [0, 0, 0.2], suspension: [0, 0.12, 0.1], motor: [0.3, 0.45, 0], escape: [0, -0.35, 0], bateria: [0, 0.5, 0.15], luces: [0.4, 0, 0], interior: [0, 0.8, 0],
};
export const pieceDir: Record<string, V3> = {
  "neumaticos/rim": [0, 0, 0.35], "neumaticos/bolts": [0, 0, 0.6],
  "frenos/caliper": [-0.3, 0.14, 0.05], "frenos/pads": [-0.12, 0.3, 0.3], "frenos/disc": [0.08, 0, 0.05],
  "suspension/spring": [0, 0.3, 0], "suspension/mount": [0, 0.5, 0], "suspension/arm": [0, -0.12, 0.2],
  "motor/cover": [0, 0.78, 0], "motor/intake": [0, 0.56, 0], "motor/headL": [0, 0.34, -0.28], "motor/headR": [0, 0.34, 0.28], "motor/pistonsL": [0, 0.17, -0.14], "motor/pistonsR": [0, 0.17, 0.14],
  "motor/crank": [0.1, -0.24, 0], "motor/pulleys": [0.28, 0, 0], "motor/belt": [0.46, 0, 0], "motor/filter": [0.25, 0.2, -0.35],
  "escape/front": [0.35, 0, 0], "escape/cat": [0.12, -0.14, 0], "escape/mid": [-0.15, 0, 0], "escape/rear": [-0.4, 0, 0], "escape/tips": [-0.65, 0, 0],
  "bateria/clamps": [0, 0.26, 0], "bateria/terminals": [0, 0.1, 0],
  "luces/lens": [0.3, 0, 0], "luces/edge": [0.2, 0, 0], "luces/led": [0.14, 0, 0], "luces/ring": [0.1, 0, 0], "luces/eye": [0.07, 0, 0], "luces/body": [0.1, 0, 0],
  "interior/seatL": [0.05, 0.1, -0.3], "interior/seatR": [0.05, 0.1, 0.3], "interior/rear": [-0.45, 0.05, 0], "interior/dash": [0.35, 0.05, 0], "interior/wheel": [0.1, 0.32, -0.12], "interior/console": [0, -0.25, 0], "interior/filter": [0.5, 0.35, 0.25], "interior/ac": [0.75, -0.02, 0],
};
export const fixPieces = new Set(["neumaticos/tyre", "frenos/pads", "suspension/damper", "motor/belt", "escape/cat", "bateria/case", "luces/eye", "luces/led", "interior/filter"]);
