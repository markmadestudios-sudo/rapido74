import Link from "next/link";
import { site } from "@/lib/site";
import { CarExplorer } from "@/components/CarExplorer";
import { BookingForm } from "@/components/BookingForm";
import { HeroWords, ReviewStack, Services, Stats, Team } from "@/components/Sections";
import { Reveal, TextReveal } from "@/components/fx";
import { BookButton } from "@/components/widgets";

export default function Home() {
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Taller mecánico · {site.short}</p>
        <h1>
          Tu coche
          <HeroWords />
          <span className="shimmer-text">hoy mismo.</span>
        </h1>
        <p className="lead">Si frena mal, hace ruido o no arranca, no lo dejes para luego. Pide cita en 30 segundos y te damos el precio antes de tocar nada.</p>
        <div className="hero-cta">
          <BookButton size="lg" />
        </div>
        <p className="hero-note">Hay huecos esta semana. Cuanto antes entres, antes sales.</p>
      </section>

      <section id="coche" className="sec">
        <Reveal>
          <p className="eyebrow">Mira dentro</p>
          <TextReveal text="Toca una pieza y mira cómo la arreglamos" />
          <p className="sec-lead">Gira el coche con el dedo. Toca el motor, los frenos o la batería y desmontamos la pieza ante tus ojos, paso a paso.</p>
        </Reveal>
        <CarExplorer />
      </section>

      <section className="sec band">
        <Reveal><Stats /></Reveal>
      </section>

      <section id="servicios" className="sec">
        <Reveal>
          <p className="eyebrow">Servicios</p>
          <TextReveal text="Todo lo que necesita tu coche, en un solo taller" />
        </Reveal>
        <Services />
      </section>

      <section id="opiniones" className="sec band">
        <Reveal>
          <p className="eyebrow">Opiniones</p>
          <TextReveal text="Lo que dicen quienes ya han venido" />
        </Reveal>
        <ReviewStack />
        <Reveal><Team /></Reveal>
      </section>

      <section id="contacto" className="sec">
        <div className="contact">
          <Reveal>
            <p className="eyebrow">Contacto</p>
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
        <p>© {new Date().getFullYear()} {site.name}</p>
        <nav aria-label="Legal">
          <Link href="/privacidad">Privacidad y cookies</Link>
          <Link href="/terminos">Términos y condiciones</Link>
        </nav>
      </footer>
    </>
  );
}
