import Link from "next/link";
import { services, site } from "@/lib/site";
import { serviceHref } from "@/lib/servicePages";

export function Footer() {
  return (
    <footer className="foot">
      <nav aria-label="Servicios">
        {services.map((s) => <Link key={s.id} href={serviceHref(s.id)}>{s.title}</Link>)}
      </nav>
      <p>© {new Date().getFullYear()} {site.name} · {site.registry}</p>
      <nav aria-label="Legal">
        <Link href="/privacidad">Privacidad y cookies</Link>
        <Link href="/terminos">Términos y condiciones</Link>
      </nav>
    </footer>
  );
}
