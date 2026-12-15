import Link from "next/link";
import { site } from "@/lib/site";
import { CarHero } from "@/components/CarHero";
import { BookingForm } from "@/components/BookingForm";
import { ReviewStack, Services, Stats, Team } from "@/components/Sections";
import { Reveal, ScrubText, TextReveal } from "@/components/fx";

export default function Home() {
  return (
    <>
      <CarHero />

      <section className="sec sec-say">
        <ScrubText text="Te enseñamos la pieza. Te damos el precio. Y entonces decides tú." />
      </section>

      <section className="sec sec-stats">
        <Reveal><Stats /></Reveal>
      </section>

      <section id="servicios" className="sec">
        <Reveal>
          <TextReveal text="Todo lo que pide tu coche" />
        </Reveal>
        <Services />
      </section>

      <section id="opiniones" className="sec band">
        <Reveal>
          <TextReveal text="Lo que dicen quienes ya han venido" />
        </Reveal>
        <ReviewStack />
        <Reveal><Team /></Reveal>
      </section>

      <section id="contacto" className="sec">
        <div className="contact">
          <Reveal>
            <TextReveal text="¿Prefieres que te llamemos?" />
            <p className="sec-lead">Déjanos tus datos y te llamamos hoy, en horario de taller.</p>
            <address className="addr">
              <p><b>Dirección</b> {site.address}</p>
              <p><b>Horario</b> {site.hours}</p>
              <p><b>Teléfono</b> <a href={site.phoneHref}>{site.phone}</a></p>
            </address>
          </Reveal>
          <Reveal delay={0.1}><BookingForm /></Reveal>
        </div>
      </section>

      <footer className="foot">
        <p>© {new Date().getFullYear()} {site.name} · {site.registry}</p>
        <nav aria-label="Legal">
          <Link href="/privacidad">Privacidad y cookies</Link>
          <Link href="/terminos">Términos y condiciones</Link>
        </nav>
      </footer>
    </>
  );
}
