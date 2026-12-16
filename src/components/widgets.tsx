"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { site } from "@/lib/site";
import { useToast } from "./Providers";

/** The one call to action. Everything that books goes through here. */
export function BookButton({ className = "", children = "Reservar cita", size = "md" }: { className?: string; children?: React.ReactNode; size?: "md" | "lg" }) {
  return (
    <a className={`btn btn-${size} ${className}`} href={site.bookingUrl} target="_blank" rel="noopener noreferrer">
      <span>{children}</span>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden className="btn-ic"><path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </a>
  );
}

/** Arrow link: arrow slides and underline grows on hover/focus. */
export function LearnMore({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="learn">
      <span className="learn-t">{children}</span>
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden className="learn-a"><path d="M4 10h11m-4-4 4 4-4 4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </Link>
  );
}

/** Heart with a little burst. Keeps its state for the session. */
export function LikeButton({ label, initial = 0 }: { label: string; initial?: number }) {
  const [on, setOn] = useState(false);
  const [pulse, setPulse] = useState(0);
  const toast = useToast();
  return (
    <button
      type="button"
      className="like"
      aria-pressed={on}
      aria-label={`${on ? "Quitar me gusta de" : "Me gusta"} ${label}`}
      onClick={() => {
        setOn(!on);
        setPulse((p) => p + 1);
        if (!on) toast(`Guardado: ${label}`, "info");
      }}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden className="like-h" data-on={on || undefined}>
        <path d="M12 21s-7.5-4.6-9.4-9.2C1.3 8.5 3.2 5 6.6 5c2 0 3.5 1.1 5.4 3.2C13.9 6.1 15.4 5 17.4 5c3.4 0 5.3 3.5 4 6.8C19.5 16.4 12 21 12 21z" />
      </svg>
      <span key={pulse} className="like-ring" aria-hidden data-go={pulse > 0 && on ? "" : undefined} />
      {initial + (on ? 1 : 0) > 0 && <span className="num">{initial + (on ? 1 : 0)}</span>}
    </button>
  );
}

/** Menu icon that morphs between burger and close. */
export function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden className="menu-ic" data-open={open || undefined}>
      <path className="m1" d="M4 7h16" />
      <path className="m2" d="M4 12h16" />
      <path className="m3" d="M4 17h16" />
    </svg>
  );
}

/** Animated success tick. */
export function SuccessCheck() {
  return (
    <svg viewBox="0 0 52 52" width="76" height="76" className="ok-check" aria-hidden>
      <circle cx="26" cy="26" r="24" className="ok-c" />
      <path d="M15 27l8 8 15-17" className="ok-p" />
    </svg>
  );
}

/** Round plus button that spills out contact options with a gooey merge. */
export function GooeyFab() {
  const [open, setOpen] = useState(false);
  const id = useId().replace(/:/g, "");
  const items = [
    { href: site.phoneHref, label: "Llamar", d: "M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.5.55 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.55 3.5a1 1 0 0 1-.25 1z" },
    { href: site.whatsapp, label: "WhatsApp", d: "M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3zm4.5 12.3c-.2.6-1.1 1.1-1.6 1.1-.4.1-1 .1-3.2-.8-2.7-1.2-4.4-3.9-4.5-4.1-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.4 2.5 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z" },
    ...(site.email ? [{ href: `mailto:${site.email}`, label: "Email", d: "M3 6h18v12H3zM3 7l9 6 9-6" }] : []),
  ];
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);
  return (
    <div className="fab" data-open={open || undefined}>
      <svg width="0" height="0" aria-hidden className="fab-defs">
        <defs>
          <filter id={`goo${id}`}>
            <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
            <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
          </filter>
        </defs>
      </svg>
      <div className="fab-goo" style={{ filter: `url(#goo${id})` }} aria-hidden>
        <span className="fab-blob fab-main" />
        {items.map((_, i) => (
          <span key={i} className="fab-blob" style={{ "--i": i } as React.CSSProperties} />
        ))}
      </div>
      {items.map((it, i) => (
        <a key={it.label} href={it.href} className="fab-item" style={{ "--i": i } as React.CSSProperties} aria-label={it.label} tabIndex={open ? 0 : -1} target={it.label === "WhatsApp" ? "_blank" : undefined} rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d={it.d} fill={it.label === "Email" ? "none" : "currentColor"} stroke={it.label === "Email" ? "currentColor" : "none"} strokeWidth="2" strokeLinejoin="round" /></svg>
        </a>
      ))}
      <button type="button" className="fab-btn" aria-expanded={open} aria-label={open ? "Cerrar contacto" : "Abrir contacto"} onClick={() => setOpen(!open)}>
        <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden className="fab-plus"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /></svg>
      </button>
    </div>
  );
}

/** Cookie banner. Equal-weight accept/reject; analytics only loads after accept. */
const KEY = "rapido74-cookies";
export function useConsent() {
  const [c, setC] = useState<"yes" | "no" | null | "loading">("loading");
  useEffect(() => {
    setC((localStorage.getItem(KEY) as "yes" | "no" | null) ?? null);
  }, []);
  const set = (v: "yes" | "no") => {
    localStorage.setItem(KEY, v);
    setC(v);
  };
  return [c, set] as const;
}

export function CookieBanner({ consent, setConsent }: { consent: ReturnType<typeof useConsent>[0]; setConsent: (v: "yes" | "no") => void }) {
  const toast = useToast();
  const ref = useRef<HTMLDivElement>(null);
  if (consent !== null) return null;
  return (
    <div className="cookies" role="dialog" aria-label="Cookies" ref={ref}>
      <p>
        Estadísticas de visitas, solo si aceptas.{" "}
        <Link href="/privacidad#cookies">Más información</Link>
      </p>
      <div className="cookies-actions">
        <button type="button" className="btn btn-ghost" onClick={() => { setConsent("no"); toast("Sin analítica. Gracias.", "info"); }}><span>Rechazar</span></button>
        <button type="button" className="btn btn-ghost" onClick={() => { setConsent("yes"); toast("Preferencia guardada", "ok"); }}><span>Aceptar</span></button>
      </div>
    </div>
  );
}
