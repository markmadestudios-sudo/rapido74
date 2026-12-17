import { services } from "./site";

// Systems you can tap on the 3D car. `explode` moves the whole system apart from the body.
export type PartId = "motor" | "frenos" | "suspension" | "escape" | "bateria" | "luces" | "neumaticos" | "interior";

export type Part = {
  id: PartId;
  name: string;
  tag: string;
  problem: string;
  steps: string[];
  time: string;
  price: string;
};

// Same price as the service list, so the two never disagree
const priceOf = (id: string) => services.find((x) => x.id === id)!.from;

export const parts: Record<PartId, Part> = {
  motor: {
    id: "motor",
    name: "Motor",
    tag: "Motor y distribución",
    problem: "Pérdida de potencia, humo, tirones, testigo del motor encendido o ruidos al arrancar.",
    steps: ["Diagnosis electrónica y lectura de averías", "Desmontaje de tapas y revisión visual", "Sustitución de la pieza dañada (correa, juntas, bujías…)", "Montaje, nivel de fluidos y prueba en carretera"],
    time: "2–8 h según avería",
    price: "Presupuesto cerrado antes de empezar",
  },
  frenos: {
    id: "frenos",
    name: "Frenos",
    tag: "Seguridad",
    problem: "Chirridos, pedal blando, vibración al frenar o el coche tira hacia un lado.",
    steps: ["Retiramos la rueda y medimos disco y pastillas", "Sustituimos pastillas (y discos si están por debajo del mínimo)", "Cambiamos el líquido si está degradado", "Prueba de frenada en banco y en carretera"],
    time: "1–2 h",
    price: priceOf("frenos"),
  },
  suspension: {
    id: "suspension",
    name: "Suspensión",
    tag: "Confort y estabilidad",
    problem: "Rebotes, golpes en baches, desgaste raro de neumáticos o el volante vibra.",
    steps: ["Revisión de amortiguadores, rótulas y silentblocks", "Desmontaje del conjunto dañado", "Montaje de la pieza nueva y par de apriete", "Alineación de dirección"],
    time: "2–4 h",
    price: priceOf("suspension"),
  },
  escape: {
    id: "escape",
    name: "Escape",
    tag: "Emisiones",
    problem: "Ruido fuerte, olor a gases, testigo de emisiones o fallo en la ITV.",
    steps: ["Localizamos fugas con el coche elevado", "Sustituimos tramo, catalizador o filtro de partículas", "Comprobamos sondas y emisiones", "Prueba de gases"],
    time: "1–3 h",
    price: "Presupuesto cerrado antes de empezar",
  },
  bateria: {
    id: "bateria",
    name: "Batería",
    tag: "Sistema eléctrico",
    problem: "El coche no arranca, luces flojas o el motor de arranque suena débil.",
    steps: ["Test de batería y alternador", "Sustitución de la batería", "Registro en la centralita si lo necesita", "Comprobación de carga"],
    time: "30–45 min",
    price: "desde 89 € con la pieza",
  },
  luces: {
    id: "luces",
    name: "Luces y faros",
    tag: "Visibilidad",
    problem: "Faro fundido, luz intermitente rápida o faros amarillentos.",
    steps: ["Identificamos la lámpara o el módulo", "Sustitución", "Regulación de altura de faros", "Comprobación de todas las luces"],
    time: "20–60 min",
    price: "desde 12 €",
  },
  neumaticos: {
    id: "neumaticos",
    name: "Neumáticos",
    tag: "Agarre",
    problem: "Desgaste desigual, pinchazo, vibración a cierta velocidad o la ITV te lo ha marcado.",
    steps: ["Desmontaje de la rueda", "Reparación o cambio de neumático", "Equilibrado", "Alineación y presión correcta"],
    time: "30–60 min",
    price: priceOf("neumaticos"),
  },
  interior: {
    id: "interior",
    name: "Interior y A/A",
    tag: "Climatización",
    problem: "El aire no enfría, mal olor o ventilación débil.",
    steps: ["Medimos presión del circuito", "Buscamos fugas con tinte UV", "Recarga de gas y cambio del filtro de habitáculo", "Desinfección del circuito"],
    time: "1–2 h",
    price: priceOf("aire"),
  },
};

export const partList = Object.values(parts);
