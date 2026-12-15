import { NextResponse } from "next/server";
import { citaSchema, fieldErrors } from "@/lib/schema";
import { tooMany } from "@/lib/rateLimit";
import { site } from "@/lib/site";

// Secrets (RESEND_API_KEY, TURNSTILE_SECRET_KEY) are read here, on the server only.
// Nothing without the NEXT_PUBLIC_ prefix ever reaches the browser.
export const runtime = "nodejs";

async function turnstileOk(token: string | undefined, ip: string) {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return true; // Turnstile not configured: honeypot + timing + rate limit still apply
  if (!token) return false;
  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";

  if (tooMany(ip)) {
    return NextResponse.json({ ok: false, error: "Demasiados intentos. Prueba en unos minutos o llámanos." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Petición no válida." }, { status: 400 });
  }

  // Bots fill the hidden field and submit instantly. Pretend it worked.
  const startedAt = Number(body.t) || 0;
  if (body.web || (startedAt && Date.now() - startedAt < 2500)) {
    return NextResponse.json({ ok: true });
  }

  if (!(await turnstileOk(body["cf-turnstile-response"] as string | undefined, ip))) {
    return NextResponse.json({ ok: false, error: "No hemos podido verificar que eres una persona." }, { status: 400 });
  }

  const parsed = citaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, errors: fieldErrors(parsed.error) }, { status: 422 });
  }
  const d = parsed.data;

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  if (key && to) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL ?? "Rapido 74 <onboarding@resend.dev>",
        to: [to],
        subject: `Nueva solicitud: ${d.servicio} · ${d.coche}`,
        text: `Nombre: ${d.nombre}\nTeléfono: ${d.telefono}\nCoche: ${d.coche}\nServicio: ${d.servicio}\n\n${d.mensaje}\n\n— ${site.name}`,
      }),
    });
    if (!res.ok) {
      return NextResponse.json({ ok: false, error: "No hemos podido enviar tu solicitud. Llámanos, por favor." }, { status: 502 });
    }
  } else {
    console.log("[cita] sin RESEND_API_KEY/CONTACT_TO_EMAIL, solicitud no enviada:", { servicio: d.servicio });
  }

  return NextResponse.json({ ok: true });
}
