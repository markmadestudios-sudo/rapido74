"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookButton, MenuIcon } from "./widgets";

const links = [
  { href: "/#coche", label: "Tu coche" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/#opiniones", label: "Opiniones" },
  { href: "/#contacto", label: "Contacto" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className="hdr">
      <Link href="/" className="logo" aria-label="Rapido 74 Taller, inicio" onClick={() => setOpen(false)}>
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden><rect width="32" height="32" rx="9" className="logo-bg" /><path d="M9 21l5-10h4l-3 6h6l-7 8 1.5-4z" fill="currentColor" /></svg>
        <span>Rapido <b>74</b></span>
      </Link>
      <nav className="nav-d" aria-label="Principal">
        {links.map((l) => <Link key={l.href} href={l.href}>{l.label}</Link>)}
      </nav>
      <div className="hdr-r">
        <BookButton className="btn-sm" />
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="menu" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>
          <MenuIcon open={open} />
        </button>
      </div>
      <nav id="menu" className="menu" data-open={open || undefined} aria-label="Menú móvil" hidden={!open}>
        {links.map((l, i) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)} style={{ "--i": i } as React.CSSProperties}>{l.label}</Link>
        ))}
      </nav>
    </header>
  );
}
