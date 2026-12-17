"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { scrollToTop } from "./Providers";
import { BookButton, MenuIcon } from "./widgets";

const links = [
  { href: "/#coche", label: "Tu coche" },
  { href: "/#servicios", label: "Servicios" },
  { href: "/#opiniones", label: "Opiniones" },
  { href: "/#contacto", label: "Contacto" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  // On the home page the logo glides to the top. From any other page it opens the home page, which starts at the top.
  const toTop = (e: React.MouseEvent) => {
    setOpen(false);
    if (path !== "/" || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    history.replaceState(null, "", "/");
    scrollToTop();
  };
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  return (
    <header className="hdr">
      <Link href="/" className="logo" aria-label="Rapido 74, ir arriba" onClick={toTop}>
        <img src="/logo-header.webp" width={48} height={48} alt="" />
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
