// Text for each service page. General car knowledge only: no claims about the workshop that Kilian has not confirmed.
import { parts } from "./parts";
import type { services } from "./site";

type Id = (typeof services)[number]["id"];
export type ServicePage = {
  slug: string;
  /** h1 and tab title, always followed by "en Sant Pere de Ribes" */
  h1: string;
  description: string;
  intro: string;
  alt: string;
  signs: string[];
  steps: string[];
  time: string;
  faq: { q: string; a: string }[];
};

export const servicePages: Record<Id, ServicePage> = {
  frenos: {
    slug: "frenos",
    h1: "Cambio de frenos",
    description: "Cambio de pastillas, discos y líquido de frenos en Sant Pere de Ribes, Garraf. Señales de desgaste, cómo trabajamos y precio. Pide cita online.",
    intro: "Los frenos avisan antes de fallar. Si chirrían, vibran o el pedal se hunde más de lo normal, conviene mirarlos cuanto antes.",
    alt: "Coche blanco con las ruedas separadas y los discos y pinzas de freno a la vista",
    signs: ["Chirrido o roce metálico al frenar", "El pedal está blando o baja más que antes", "El volante o el pedal vibran al frenar", "El coche se va hacia un lado", "Se enciende el testigo de frenos"],
    steps: parts.frenos.steps,
    time: parts.frenos.time,
    faq: [
      { q: "¿Cada cuánto se cambian las pastillas?", a: "No hay un kilometraje fijo: depende del coche, del peso y de si conduces por ciudad o por carretera. Lo fiable es medir el grosor en cada revisión." },
      { q: "¿Hay que cambiar los discos a la vez?", a: "No siempre. Cada disco lleva un grosor mínimo marcado por el fabricante. Si está por encima y no está deformado, puede seguir." },
      { q: "¿El líquido de frenos caduca?", a: "Sí. Absorbe humedad con el tiempo y frena peor en caliente. Muchos fabricantes piden cambiarlo cada dos años." },
      { q: "¿Puedo seguir conduciendo si chirrían?", a: "Un chirrido leve puede ser solo suciedad o humedad. Si es constante, suena a metal o el pedal ha cambiado, no esperes: llámanos antes de coger el coche." },
    ],
  },
  aceite: {
    slug: "cambio-de-aceite",
    h1: "Cambio de aceite y filtros",
    description: "Cambio de aceite y filtros en Sant Pere de Ribes, Garraf. Cuándo toca, qué aceite necesita tu coche y precio. Pide cita online.",
    intro: "Es el mantenimiento más sencillo y el que más alarga la vida del motor. El aceite viejo lubrica peor y deja pasar suciedad.",
    alt: "Motor del coche visto de cerca, con la tapa y los colectores a la vista",
    signs: ["Ha pasado un año desde el último cambio", "Se enciende el aviso de mantenimiento", "El nivel baja de la marca mínima", "El motor suena más áspero en frío", "Compraste el coche de segunda mano y no sabes cuándo se hizo"],
    steps: ["Miramos qué aceite pide el fabricante para tu motor", "Vaciamos el aceite usado y cambiamos el filtro", "Ponemos el aceite nuevo y revisamos el resto de niveles", "Comprobamos que no hay fugas y ponemos a cero el aviso"],
    time: "Menos de 1 h",
    faq: [
      { q: "¿Cada cuánto toca cambiar el aceite?", a: "Lo marca el libro de mantenimiento de tu coche. Como referencia, una vez al año aunque hagas pocos kilómetros, porque el aceite también envejece parado." },
      { q: "¿Qué aceite lleva mi coche?", a: "El que indique el fabricante: importan la viscosidad (por ejemplo, 5W-30) y la norma. Con la matrícula o el manual lo sabemos." },
      { q: "¿Pierdo la garantía del coche si no voy al concesionario?", a: "No. En la Unión Europea puedes hacer el mantenimiento en un taller independiente si se siguen las indicaciones del fabricante. Guarda siempre la factura." },
      { q: "Se ha encendido el testigo rojo de aceite. ¿Qué hago?", a: "Para el motor en cuanto sea seguro y no sigas conduciendo. El testigo rojo indica falta de presión, y unos minutos pueden romper el motor. Llámanos." },
    ],
  },
  neumaticos: {
    slug: "neumaticos",
    h1: "Cambio de neumáticos",
    description: "Cambio de neumáticos, equilibrado, alineación y pinchazos en Sant Pere de Ribes, Garraf. Cuándo cambiarlos y precio. Pide cita online.",
    intro: "Son lo único del coche que toca el suelo. Con poco dibujo se alarga la frenada, sobre todo en mojado.",
    alt: "Coche blanco con las cuatro ruedas separadas de su sitio",
    signs: ["El dibujo se acerca a 1,6 mm, el mínimo legal", "Se gastan más por un lado que por el otro", "El volante vibra a cierta velocidad", "Hay grietas, cortes o bultos en el lateral", "Pierden presión cada pocos días"],
    steps: parts.neumaticos.steps,
    time: parts.neumaticos.time,
    faq: [
      { q: "¿Cómo sé si tengo que cambiarlos?", a: "El mínimo legal es 1,6 mm de dibujo. Truco rápido: mete una moneda de 1 € en el dibujo. Si se ve entero el borde dorado, toca revisarlos." },
      { q: "¿Se pueden cambiar solo dos?", a: "Sí, siempre los dos del mismo eje y con la misma medida. Lo habitual es montar los mejores detrás, para que el coche sea más estable en mojado." },
      { q: "¿Todos los pinchazos se reparan?", a: "No. Suele poder repararse si el agujero es pequeño y está en la banda de rodadura. En el lateral, o si has rodado sin aire, hay que cambiar el neumático." },
      { q: "¿Cuándo hace falta alinear?", a: "Cuando el coche se va hacia un lado, el volante queda torcido o los neumáticos se gastan de forma desigual. También es recomendable después de un golpe fuerte." },
    ],
  },
  diagnosis: {
    slug: "diagnosis",
    h1: "Diagnosis electrónica",
    description: "Diagnosis electrónica del coche en Sant Pere de Ribes, Garraf. Testigo del motor, fallos eléctricos y lectura de averías. Precio y cita online.",
    intro: "Un testigo encendido no dice qué pieza falla, solo que algo va mal. La diagnosis sirve para encontrar la causa antes de cambiar nada.",
    alt: "Interior del coche sin carrocería, con la batería, el motor y los asientos a la vista",
    signs: ["Testigo del motor, ABS o airbag encendido", "El coche da tirones o entra en modo avería", "Le cuesta arrancar o se queda sin batería", "Consume más que antes", "Algo eléctrico falla a ratos"],
    steps: ["Nos cuentas qué notas y cuándo pasa", "Leemos los códigos de avería de las centralitas", "Comprobamos la pieza o el cable sospechoso, no solo el código", "Te explicamos qué falla y cuánto cuesta arreglarlo"],
    time: "Según la avería",
    faq: [
      { q: "¿Puedo seguir conduciendo con el testigo del motor?", a: "Si está fijo y en ámbar, normalmente puedes llegar al taller con suavidad. Si parpadea, está en rojo o el coche pierde fuerza, para y llámanos." },
      { q: "¿No basta con borrar el código?", a: "No. El aviso vuelve si la causa sigue ahí, y mientras tanto puede dañarse otra pieza." },
      { q: "¿El código dice exactamente qué pieza cambiar?", a: "No siempre. Indica la zona o la señal que no cuadra. Por eso hay que comprobarlo: el fallo puede ser un cable o un conector, y no la pieza." },
      { q: "¿Qué tengo que contaros al traerlo?", a: "Cuándo empezó, si pasa en frío o en caliente, a qué velocidad y qué testigos has visto. Una foto del cuadro ayuda mucho." },
    ],
  },
  motor: {
    slug: "motor-y-distribucion",
    h1: "Motor y correa de distribución",
    description: "Correa de distribución, bomba de agua, juntas y reparación de motor en Sant Pere de Ribes, Garraf. Presupuesto antes de empezar. Pide cita.",
    intro: "Una correa de distribución cambiada a tiempo es mantenimiento. Si se rompe en marcha, en muchos motores es una avería muy cara.",
    alt: "Motor del coche con la tapa, los colectores y la batería separados",
    signs: ["Se acerca el cambio de correa según el libro", "Pierde potencia o da tirones", "Sale humo azul, blanco denso o negro", "La temperatura sube más de lo normal", "Hay manchas de aceite o líquido bajo el coche"],
    steps: parts.motor.steps,
    time: parts.motor.time,
    faq: [
      { q: "¿Cuándo se cambia la correa de distribución?", a: "Cuando lo marca el fabricante, por kilómetros o por años, lo que llegue antes. Cambia mucho entre motores: con la matrícula lo miramos." },
      { q: "¿Cómo sé si mi coche lleva correa o cadena?", a: "Depende del motor, no de la marca. La cadena suele durar más, pero también puede estirarse y hacer ruido. Te lo confirmamos con la matrícula." },
      { q: "¿Por qué se cambia la bomba de agua a la vez?", a: "En muchos motores la mueve la misma correa. Si la bomba falla después, hay que volver a desmontar todo y pagar dos veces la mano de obra." },
      { q: "El coche se calienta. ¿Puedo seguir?", a: "No. Para, apaga el motor y deja que se enfríe. No abras el tapón del refrigerante en caliente: sale a presión y quema. Luego llámanos." },
    ],
  },
  suspension: {
    slug: "suspension-y-direccion",
    h1: "Suspensión y dirección",
    description: "Amortiguadores, rótulas, silentblocks y alineación en Sant Pere de Ribes, Garraf. Señales de desgaste y precio. Pide cita online.",
    intro: "La suspensión mantiene las ruedas pegadas al suelo. Se gasta poco a poco, y por eso cuesta notarlo hasta que el coche rebota o golpea.",
    alt: "Coche con la carrocería levantada y los muelles, amortiguadores y ruedas a la vista",
    signs: ["El coche rebota varias veces tras un bache", "Golpes o crujidos al pasar badenes", "Se inclina mucho en las curvas", "Los neumáticos se gastan de forma rara", "El volante vibra o tiene holgura"],
    steps: parts.suspension.steps,
    time: parts.suspension.time,
    faq: [
      { q: "¿Cuánto duran los amortiguadores?", a: "Depende del uso y de las carreteras. Conviene revisarlos a partir de unos 80.000 km, o antes si notas rebotes o manchas de aceite en ellos." },
      { q: "¿Se cambian de uno en uno?", a: "Lo correcto es cambiar los dos del mismo eje. Con uno nuevo y otro gastado, el coche se comporta distinto a cada lado." },
      { q: "¿Es peligroso conducir con ellos gastados?", a: "Sí. Se alarga la frenada y el coche agarra peor en curva y en mojado." },
      { q: "¿Hay que alinear después?", a: "Casi siempre que se tocan piezas de dirección o suspensión. Si no, el coche puede irse hacia un lado y gastar los neumáticos nuevos." },
    ],
  },
  aire: {
    slug: "aire-acondicionado",
    h1: "Aire acondicionado del coche",
    description: "Carga de aire acondicionado, fugas y desinfección en Sant Pere de Ribes, Garraf. Por qué no enfría, qué hacemos y precio. Pide cita online.",
    intro: "Si el aire ya no enfría como antes, a menudo hay una fuga pequeña. Rellenar gas sin buscarla es pagar dos veces.",
    alt: "Coche con la carrocería levantada y los asientos y el salpicadero a la vista",
    signs: ["Sale aire, pero no frío", "Enfría un rato y luego deja de hacerlo", "Huele a humedad al encenderlo", "Sale poco aire aunque lo pongas al máximo", "Los cristales tardan en desempañarse"],
    steps: parts.interior.steps,
    time: parts.interior.time,
    faq: [
      { q: "¿Cada cuánto hay que cargar el gas?", a: "No hay una fecha fija. El circuito pierde muy poco al año si está bien. Si enfría menos de un verano a otro, hay que comprobar si hay una fuga." },
      { q: "¿Qué gas lleva mi coche?", a: "Los más recientes suelen llevar R1234yf y los anteriores R134a. No son intercambiables, y suele indicarlo una etiqueta bajo el capó. El gas influye en el precio." },
      { q: "¿Por qué huele mal?", a: "Por humedad y suciedad en el evaporador o por un filtro de habitáculo viejo. Se arregla con filtro nuevo y desinfección." },
      { q: "¿Conviene encenderlo en invierno?", a: "Sí, unos minutos de vez en cuando. Mantiene lubricado el circuito y ayuda a quitar el vaho de los cristales." },
    ],
  },
  itv: {
    slug: "pre-itv",
    h1: "Revisión pre-ITV",
    description: "Revisión pre-ITV en Sant Pere de Ribes, Garraf: luces, frenos, neumáticos y emisiones. Qué miran, cada cuánto toca y precio. Pide cita online.",
    intro: "Muchos coches suspenden por cosas pequeñas: una bombilla, un neumático o una escobilla. Mejor encontrarlas antes que volver a la estación.",
    alt: "Coche blanco con los faros y pilotos separados para revisarlos",
    signs: ["La ITV caduca en las próximas semanas", "Hay un testigo encendido en el cuadro", "Alguna luz no funciona o apunta mal", "Los neumáticos están cerca del límite", "El parabrisas tiene un golpe o las escobillas dejan marcas"],
    steps: ["Revisamos luces, matrícula, cristales y cinturones", "Comprobamos frenos, dirección y suspensión", "Medimos neumáticos y miramos fugas y emisiones", "Te damos la lista de lo que hay que arreglar y su precio"],
    time: "Menos de 1 h, sin reparaciones",
    faq: [
      { q: "¿Cada cuánto pasa la ITV un turismo?", a: "La primera, a los 4 años. Después, cada 2 años hasta los 10, y desde entonces cada año." },
      { q: "¿Puedo pasarla antes de que caduque?", a: "Sí. Si la pasas como mucho un mes antes, conservas la fecha de vencimiento que tenías." },
      { q: "¿Qué pasa si sale desfavorable?", a: "Solo puedes conducir el coche hasta el taller y volver a la estación, y tienes un máximo de dos meses para arreglarlo. Si sale negativa, tiene que ir en grúa." },
      { q: "¿La pre-ITV garantiza que pase?", a: "No: la decisión es de la estación de ITV. Sirve para detectar antes los fallos que más se repiten." },
    ],
  },
};

export const serviceHref = (id: Id) => `/servicios/${servicePages[id].slug}/`;
