"use client";

import { useEffect, useId, useRef, useState } from "react";
import { citaSchema, fieldErrors, type FieldErrors } from "@/lib/schema";
import { serviceOptions, site } from "@/lib/site";
import { useToast } from "./Providers";
import { useConfetti } from "./fx";
import { SuccessCheck } from "./widgets";

/* ---------- Text input with a clear button; the cleared text dissolves away ---------- */
function Field({ label, name, value, onChange, error, type = "text", autoComplete, inputMode, multiline = false, hint }: {
  label: string; name: string; value: string; onChange: (v: string) => void; error?: string; type?: string; autoComplete?: string; inputMode?: "tel" | "text"; multiline?: boolean; hint?: string;
}) {
  const id = useId();
  const [ghost, setGhost] = useState<{ t: string; k: number } | null>(null);
  const clear = () => {
    if (!value) return;
    setGhost({ t: value, k: Date.now() });
    onChange("");
    setTimeout(() => setGhost(null), 700);
  };
  const common = {
    id, name, value, autoComplete, inputMode,
    "aria-invalid": !!error || undefined,
    "aria-describedby": error ? `${id}-e` : hint ? `${id}-h` : undefined,
    onChange: (e: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => onChange(e.target.value),
    placeholder: " ",
  };
  return (
    <div className="field" data-error={error ? "" : undefined} data-k={error}>
      <div className="field-box">
        {multiline ? <textarea rows={3} {...common} /> : <input type={type} {...common} />}
        <label htmlFor={id}>{label}</label>
        {ghost && (
          <span className="ghost" key={ghost.k} aria-hidden>
            {ghost.t.split("").map((c, i) => (
              <span key={i} style={{ "--d": `${(i % 9) * 30}ms`, "--x": `${((i * 37) % 21) - 10}px`, "--y": `${-((i * 53) % 17) - 4}px` } as React.CSSProperties}>{c === " " ? " " : c}</span>
            ))}
          </span>
        )}
        {value && !multiline && (
          <button type="button" className="clear" onClick={clear} aria-label={`Borrar ${label.toLowerCase()}`}>
            <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          </button>
        )}
      </div>
      {error ? <p className="err" id={`${id}-e`} role="alert">{error}</p> : hint ? <p className="hint" id={`${id}-h`}>{hint}</p> : null}
    </div>
  );
}

/* ---------- Dropdown that morphs out of its own button ---------- */
function Dropdown({ label, value, onChange, options, error }: { label: string; value: string; onChange: (v: string) => void; options: readonly string[]; error?: string }) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);
  const key = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
    else if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setHi((h) => Math.min(h + 1, options.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setHi((h) => Math.max(h - 1, 0)); }
    else if ((e.key === "Enter" || e.key === " ") && open) { e.preventDefault(); onChange(options[hi]); setOpen(false); }
  };
  return (
    <div className="field" data-error={error ? "" : undefined} data-k={error} ref={root}>
      <div className="dd" data-open={open || undefined} onKeyDown={key}>
        <button type="button" className="dd-btn" role="combobox" aria-expanded={open} aria-controls={`${id}-l`} aria-haspopup="listbox" aria-invalid={!!error || undefined} onClick={() => setOpen(!open)}>
          <span className="dd-label">{label}</span>
          <span className="dd-val">{value || "Elige uno"}</span>
          <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden className="dd-ch"><path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <ul id={`${id}-l`} role="listbox" className="dd-list" aria-label={label}>
          {options.map((o, i) => (
            <li key={o} role="option" aria-selected={o === value} data-hi={hi === i || undefined} style={{ "--i": i } as React.CSSProperties} onPointerEnter={() => setHi(i)} onClick={() => { onChange(o); setOpen(false); }}>
              {o}
            </li>
          ))}
        </ul>
      </div>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}

/* ---------- Checkbox whose tick draws itself ---------- */
function Check({ checked, onChange, error, children }: { checked: boolean; onChange: (v: boolean) => void; error?: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <div className="field" data-error={error ? "" : undefined} data-k={error}>
      <label className="check" htmlFor={id}>
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-invalid={!!error || undefined} />
        <span className="check-box" aria-hidden>
          <svg viewBox="0 0 20 20" width="18" height="18"><path d="M4.5 10.5l3.6 3.6L15.5 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
        <span>{children}</span>
      </label>
      {error && <p className="err" role="alert">{error}</p>}
    </div>
  );
}

export function BookingForm() {
  const toast = useToast();
  const confetti = useConfetti();
  const [v, setV] = useState({ nombre: "", telefono: "", coche: "", servicio: "", mensaje: "", consentimiento: false });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [trap, setTrap] = useState("");
  const startedAt = useRef(0);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => { startedAt.current = Date.now(); }, []);

  const set = <K extends keyof typeof v>(k: K) => (val: (typeof v)[K]) => {
    setV((s) => ({ ...s, [k]: val }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = citaSchema.safeParse(v);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      setErrors(errs);
      toast("Revisa los campos marcados", "error");
      const form = e.currentTarget;
      requestAnimationFrame(() => {
        // shake every invalid field, every time (CSS animations don't restart on their own)
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          form.querySelectorAll("[data-error] .field-box, [data-error] .dd, [data-error] .check").forEach((el) =>
            el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(7px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }], { duration: 420, easing: "cubic-bezier(.36,.07,.19,.97)" }),
          );
        }
        (form.querySelector("[data-error] input, [data-error] textarea, [data-error] button") as HTMLElement | null)?.focus();
      });
      return;
    }
    setState("sending");
    try {
      const fd = new FormData(e.currentTarget);
      const res = await fetch("/api/cita.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, web: trap, t: startedAt.current, "cf-turnstile-response": fd.get("cf-turnstile-response") ?? undefined }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string; errors?: FieldErrors };
      if (!res.ok || !data.ok) {
        if (data.errors) setErrors(data.errors);
        toast(data.error ?? "No se ha podido enviar. Prueba otra vez o llámanos.", "error");
        setState("idle");
        return;
      }
      setState("done");
      const r = btn.current?.getBoundingClientRect();
      confetti(r ? r.left + r.width / 2 : undefined, r ? r.top : undefined);
      toast("Recibido. Te llamamos hoy mismo.", "ok");
    } catch {
      toast("Sin conexión. Prueba otra vez o llámanos.", "error");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <div className="done" role="status">
        <SuccessCheck />
        <h3>¡Recibido!</h3>
        <p>Te llamamos hoy en horario de taller para confirmar. Si es urgente, llama ya al <a href={site.phoneHref}>{site.phone}</a>.</p>
      </div>
    );
  }

  const sitekey = process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY;
  return (
    <form className="form" onSubmit={submit} noValidate>
      {sitekey && <script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer />}
      <Field label="Nombre" name="nombre" value={v.nombre} onChange={set("nombre")} error={errors.nombre} autoComplete="name" />
      <Field label="Teléfono" name="telefono" value={v.telefono} onChange={set("telefono")} error={errors.telefono} type="tel" inputMode="tel" autoComplete="tel" />
      <Field label="Coche (marca y modelo)" name="coche" value={v.coche} onChange={set("coche")} error={errors.coche} hint="Por ejemplo: Audi A5 2019" />
      <Dropdown label="¿Qué necesitas?" value={v.servicio} onChange={set("servicio")} options={serviceOptions} error={errors.servicio} />
      <Field label="Cuéntanos qué le pasa (opcional)" name="mensaje" value={v.mensaje} onChange={set("mensaje")} error={errors.mensaje} multiline />
      <div className="hp" aria-hidden>
        <label>No rellenes esto<input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} /></label>
      </div>
      {sitekey && <div className="cf-turnstile" data-sitekey={sitekey} />}
      <Check checked={v.consentimiento} onChange={set("consentimiento")} error={errors.consentimiento}>
        Acepto que {site.short} me llame para gestionar mi solicitud. Más información en la <a href="/privacidad/">política de privacidad</a>.
      </Check>
      <button ref={btn} type="submit" className="btn btn-lg btn-block" disabled={state === "sending"}>
        <span>{state === "sending" ? "Enviando…" : "Que me llamen hoy"}</span>
      </button>
    </form>
  );
}
