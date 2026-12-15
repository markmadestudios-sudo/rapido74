import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Términos y condiciones",
  description: `Condiciones de uso de la web y de los servicios de ${site.name}.`,
  alternates: { canonical: "/terminos" },
};

export default function Terminos() {
  return (
    <article className="legal">
      <Link href="/" className="back">← Volver</Link>
      <h1>Términos y condiciones</h1>
      <p className="meta">Plantilla pendiente de revisión legal. Completa los datos marcados antes de publicar.</p>

      <h2>1. Titular</h2>
      <p>Esta web pertenece a {site.owner}, {site.taxId}, con domicilio en {site.address}. {site.registry}. Contacto: <a href={site.phoneHref}>{site.phone}</a>{site.email && <> · <a href={`mailto:${site.email}`}>{site.email}</a></>}.</p>

      <h2>2. Uso de la web</h2>
      <p>La web es informativa. Los precios «desde» son orientativos y no incluyen piezas ni casos especiales; el precio final se te comunica y aceptas antes de empezar la reparación.</p>

      <h2>3. Citas</h2>
      <p>Las citas se gestionan con el calendario enlazado. Si no puedes venir, avísanos con antelación para liberar el hueco.</p>

      <h2>4. Presupuestos y garantía</h2>
      <p>Todo trabajo se presupuesta antes de ejecutarse. Las reparaciones tienen la garantía legal vigente sobre mano de obra y piezas, según la normativa de consumidores. El plazo de garantía comercial, si lo hay, se indica en tu factura.</p>

      <h2>5. Responsabilidad</h2>
      <p>Las animaciones 3D son ilustrativas y no sustituyen una revisión profesional de tu vehículo. No nos hacemos responsables de usos indebidos de la web.</p>

      <h2>6. Propiedad intelectual</h2>
      <p>Los textos, diseños y modelos de esta web son de su titular. No pueden copiarse sin permiso.</p>

      <h2>7. Ley aplicable</h2>
      <p>Legislación española. Para reclamaciones, puedes dirigirte a nosotros o a los servicios de consumo de tu comunidad autónoma.</p>
    </article>
  );
}
