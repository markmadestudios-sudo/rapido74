import { z } from "zod";
import { serviceOptions } from "./site";

// Instant feedback in the browser. The real check is public/api/cita.php: change both together.
export const citaSchema = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre").max(80, "Demasiado largo"),
  telefono: z
    .string()
    .trim()
    .regex(/^(\+34|0034)?[\s.-]?[6789]\d{2}[\s.-]?\d{3}[\s.-]?\d{3}$/, "Escribe un teléfono válido de España"),
  coche: z.string().trim().min(2, "Indica marca y modelo").max(80, "Demasiado largo"),
  servicio: z.string().refine((v) => serviceOptions.includes(v), "Elige un servicio"),
  mensaje: z.string().trim().max(600, "Máximo 600 caracteres").default(""),
  consentimiento: z.boolean().refine((v) => v === true, "Necesitamos tu permiso para llamarte"),
});

export type CitaInput = z.input<typeof citaSchema>;
export type FieldErrors = Partial<Record<keyof CitaInput, string>>;

export function fieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof CitaInput | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}
