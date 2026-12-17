import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { services, share, site } from "@/lib/site";
import { serviceHref, servicePages } from "@/lib/servicePages";
import { BookButton } from "@/components/widgets";
import { Footer } from "@/components/Footer";

type Props = { params: Promise<{ slug: string }> };
const find = (slug: string) => services.find((s) => servicePages[s.id].slug === slug);

export const dynamicParams = false;
export const generateStaticParams = () => services.map((s) => ({ slug: servicePages[s.id].slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = find((await params).slug);
  if (!s) return {};
  const p = servicePages[s.id], url = serviceHref(s.id), title = `${p.h1} en Sant Pere de Ribes`;
  return {
    title,
    description: p.description,
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "es_ES", siteName: site.name, url, title: `Rapido74 · ${title}`, description: p.description, images: [share] },
    twitter: { card: "summary_large_image", title: `Rapido74 · ${title}`, description: p.description, images: [share] },
  };
}

export default async function ServicePage({ params }: Props) {
  const s = find((await params).slug);
  if (!s) notFound();
  const p = servicePages[s.id];
  const url = `${site.url}${serviceHref(s.id)}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Service", name: p.h1, description: p.description, url, areaServed: ["Sant Pere de Ribes", "Garraf"], provider: { "@type": "AutoRepair", name: site.name, url: site.url, telephone: site.phone } },
      { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Inicio", item: `${site.url}/` }, { "@type": "ListItem", position: 2, name: p.h1, item: url }] },
    ],
  };

  return (
    <>
      <article className="svc">
        <Link href="/#servicios" className="back">← Todos los servicios</Link>
        <div className="svc-top">
          <div>
            <h1>{p.h1} <span>en Sant Pere de Ribes</span></h1>
            <p className="lead">{p.intro}</p>
            <dl className="svc-facts">
              <div><dt>Precio</dt><dd>{s.from === "presupuesto" ? "Con presupuesto" : s.from}</dd></div>
              <div><dt>Tiempo</dt><dd>{p.time}</dd></div>
            </dl>
            <div className="hero-cta"><BookButton size="lg" /></div>
          </div>
          <img src={`/servicios-img/${s.id}.webp`} width={1200} height={800} alt={p.alt} fetchPriority="high" />
        </div>

        <div className="svc-cols">
          <section>
            <h2>Cuándo traerlo</h2>
            <ul className="svc-signs">{p.signs.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
          <section>
            <h2>Qué hacemos</h2>
            <ol className="svc-steps">{p.steps.map((x) => <li key={x}>{x}</li>)}</ol>
            <p className="svc-note">El precio final depende de tu coche. Te lo decimos antes de tocar nada.</p>
          </section>
        </div>

        <section>
          <h2>Preguntas frecuentes</h2>
          <div className="svc-faq">
            {p.faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
          </div>
        </section>

        <section className="svc-end">
          <h2>¿Lo miramos?</h2>
          <p>{site.address}. {site.hours}. También puedes llamar al <a href={site.phoneHref}>{site.phone}</a>.</p>
          <div className="hero-cta"><BookButton size="lg" /></div>
        </section>
      </article>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
