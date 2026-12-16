// Single place for business data. Replace every value marked TODO before launch.
export const site = {
  name: "Rapido 74 Taller",
  short: "Rapido 74",
  title: "Taller mecánico en Sant Pere de Ribes · Rapido 74",
  // Real domain: set NEXT_PUBLIC_SITE_URL. Otherwise the current demo address (Vercel), then a placeholder.
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "https://rapido74.example"),
  description:
    "Taller mecánico en Sant Pere de Ribes, en el Garraf: frenos, aceite, neumáticos, diagnosis y pre-ITV. Pide cita online. Precio antes de tocar el coche.",
  phone: "+34 692 041 938",
  phoneHref: "tel:+34692041938",
  whatsapp: "https://wa.me/34692041938",
  email: "", // TODO: while empty, the site shows no email at all
  address: "Calle Murcia, 87-89, 08812 Sant Pere de Ribes (Barcelona)",
  hours: "Lunes a viernes, 9:00–13:00 y 15:00–18:00",
  hoursSchema: ["Mo-Fr 09:00-13:00", "Mo-Fr 15:00-18:00"], // same hours, in the format Google reads
  // Google Calendar appointment scheduling page. Paste the real link here.
  bookingUrl: process.env.NEXT_PUBLIC_BOOKING_URL ?? "https://calendar.google.com/calendar/appointments/schedules/TODO",
  owner: "Kilian Shiva Casado Sharma", // legal pages
  taxId: "NIF 48185521S",
  registry: "N.º de inscripción de industria 19572",
};

// Search engines are blocked until you set ALLOW_INDEXING=true (do this at launch, with real content).
export const allowIndexing = process.env.ALLOW_INDEXING === "true";

// Optional Google Analytics. Without it there is no tracking and no cookie banner.
export const gaId = process.env.NEXT_PUBLIC_GA_ID;

export const services = [
  { id: "frenos", title: "Frenos", text: "Pastillas, discos, líquido y revisión completa del circuito.", from: "desde 59 €" },
  { id: "aceite", title: "Aceite y filtros", text: "Cambio de aceite, filtros y revisión de niveles en menos de una hora.", from: "desde 49 €" },
  { id: "neumaticos", title: "Neumáticos", text: "Montaje, equilibrado, alineación y reparación de pinchazos.", from: "desde 15 €" },
  { id: "diagnosis", title: "Diagnosis electrónica", text: "Leemos la centralita y te explicamos qué falla, sin rodeos.", from: "desde 35 €" },
  { id: "motor", title: "Motor y distribución", text: "Correa, bomba de agua, juntas y reparaciones de motor.", from: "presupuesto" },
  { id: "suspension", title: "Suspensión y dirección", text: "Amortiguadores, rótulas, silentblocks y geometría.", from: "desde 79 €" },
  { id: "aire", title: "Aire acondicionado", text: "Carga, fugas y desinfección del circuito de climatización.", from: "desde 55 €" },
  { id: "itv", title: "Pre-ITV", text: "Revisamos todo lo que mira la ITV para que pases a la primera.", from: "desde 25 €" },
] as const;

export const serviceOptions: readonly string[] = [...services.map((s) => s.title as string), "Otra cosa / no lo sé"];

// ===== PLACEHOLDER CONTENT: replace with real data before launch. =====
// Do not publish invented numbers or reviews: they must be true and attributable.
export const stats = [
  { value: 2, suffix: "+", label: "años de trabajo" },
  { value: 1000, suffix: "+", label: "vehículos reparados" },
  { value: 24, suffix: " h", label: "para darte presupuesto" }, // TODO
  { value: 12, suffix: " meses", label: "de garantía en mano de obra" }, // TODO
];

export const team = [
  { name: "Nombre 1 (TODO)", role: "Jefe de taller" },
  { name: "Nombre 2 (TODO)", role: "Mecánico" },
  { name: "Nombre 3 (TODO)", role: "Electrónica" },
  { name: "Nombre 4 (TODO)", role: "Recepción" },
];

// Real Google reviews, word for word. Longest first: in the closed stack it covers the others.
export const reviews = [
  { name: "Sílvia", source: "Reseña de Google", text: "Muy contenta con el servicio de Rapido74, desde que llego al barrio, Killian es mi mecánico de confianza y a pesar de que tenga mucho trabajo, siempre encuentra un hueco para solucionarme las urgencias, está al caso del mantenimiento del coche, me facilita mucho cualquier gestión y siempre tiene buen trato con el cliente siendo profesional y nada excesivo en costes recomendandome lo mejor en cada momento. 5 estrellas le doy." },
  { name: "Ivan G.", source: "Reseña de Google", text: "Muy buen trato con el cliente, siempre honesto, te va diciendo todo lo que tiene el coche, lo que le ha hecho, buenos precios y rapidez, te hace siempre un hueco si es algo urgente, 100x100 recomendado!" },
  { name: "Aurora D.", source: "Reseña de Google", text: "Se me rompió el cable del embrague y Neumáticos Roda me recomendó este taller. La grúa les llevó la furgoneta y el Sr. Kylian me arregló la avería super rápido, muy profesionales." },
];
