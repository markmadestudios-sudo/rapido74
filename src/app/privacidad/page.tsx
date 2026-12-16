import type { Metadata } from "next";
import Link from "next/link";
import { gaId, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidad y cookies",
  description: `Cómo ${site.name} trata tus datos personales y qué cookies usa esta web.`,
  alternates: { canonical: "/privacidad" },
};

export default function Privacidad() {
  return (
    <article className="legal">
      <Link href="/" className="back">← Volver</Link>
      <h1>Política de privacidad y cookies</h1>
      <p className="meta">Plantilla pendiente de revisión legal. Completa los datos marcados antes de publicar.</p>

      <h2>1. Responsable</h2>
      <p>{site.owner} · {site.taxId} · {site.address}{site.email && <> · <a href={`mailto:${site.email}`}>{site.email}</a></>} · <a href={site.phoneHref}>{site.phone}</a>.</p>

      <h2>2. Qué datos recogemos y para qué</h2>
      <p>Si rellenas el formulario de contacto tratamos tu nombre, teléfono, vehículo y el mensaje que escribas, únicamente para llamarte y gestionar tu solicitud o presupuesto. La base jurídica es tu consentimiento (art. 6.1.a RGPD) y, si contratas, la ejecución del servicio (art. 6.1.b).</p>
      <p>Cuando reservas cita con el botón «Reservar cita» pasas al calendario de Google, que trata tus datos según su propia política de privacidad.</p>

      <h2>3. Cuánto tiempo los guardamos</h2>
      <p>Mientras gestionamos tu solicitud y, después, durante los plazos legales aplicables. Si no llegas a ser cliente, los borramos en un máximo de 12 meses.</p>

      <h2>4. A quién se los cedemos</h2>
      <p>No los vendemos. Usamos proveedores que los tratan en nuestro nombre (alojamiento web y envío de correo). No hay cesiones a terceros salvo obligación legal.</p>

      <h2>5. Tus derechos</h2>
      <p>Puedes acceder, rectificar, suprimir, oponerte, limitar el tratamiento y pedir la portabilidad {site.email ? <>escribiendo a <a href={`mailto:${site.email}`}>{site.email}</a></> : <>por escrito en {site.address}, o en el <a href={site.phoneHref}>{site.phone}</a></>}. Si crees que no hemos atendido bien tus derechos, puedes reclamar ante la Agencia Española de Protección de Datos (aepd.es).</p>

      <h2 id="cookies">6. Cookies</h2>
      {gaId ? <><p><b>Técnicas:</b> guardamos en tu navegador (almacenamiento local) solo tu elección sobre cookies. No requiere consentimiento.</p>
      <p><b>Analítica:</b> solo si pulsas «Aceptar», cargamos Google Analytics, un servicio de Google que usa cookies (_ga) para medir las visitas. Si pulsas «Rechazar», no se carga. Puedes borrar tu elección limpiando los datos del sitio en tu navegador.</p></> : <p>Esta web no usa cookies de analítica ni de publicidad. Si reservas cita, pasas al calendario de Google, que usa sus propias cookies.</p>}
    </article>
  );
}
