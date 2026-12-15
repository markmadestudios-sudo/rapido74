import Link from "next/link";
import type { Metadata } from "next";
import { BookButton } from "@/components/widgets";

export const metadata: Metadata = { title: "Página no encontrada", robots: { index: false } };

export default function NotFound() {
  return (
    <section className="legal nf">
      <p className="eyebrow">Error 404</p>
      <h1>Esta página se ha ido a revisión</h1>
      <p className="lead">No la encontramos, pero el taller sigue abierto. Vuelve al inicio o pide cita directamente.</p>
      <div className="hero-cta">
        <BookButton size="lg" />
        <Link href="/" className="btn btn-ghost btn-lg"><span>Ir al inicio</span></Link>
      </div>
    </section>
  );
}
