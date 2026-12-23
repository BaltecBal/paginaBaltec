import { STORE_PATH } from '../lib/router';
import { inSentence, listOf } from '../lib/store';
import { homeCategories } from './home-categories';

export interface Faq {
  q: string;
  a: string;
  link?: { href: string; label: string };
}

/** The questions of the home page. Also published as FAQPage (lib/head.ts). */
export const faqs: Faq[] = [
  {
    q: '¿Qué es el balanceo dinámico industrial?',
    a: 'El balanceo dinámico industrial es el proceso de corregir el desequilibrio de masas en piezas rotantes (rotores, impulsores, ejes, poleas) que genera vibración, ruido y desgaste prematuro. Se realiza midiendo y compensando las fuerzas centrífugas desiguales en uno o más planos, conforme a la norma ISO 21940 (ex ISO 1940-1). Un equipo correctamente balanceado opera con mayor eficiencia, menor consumo y vida útil extendida.',
  },
  {
    q: '¿En qué se diferencia el balanceo en banco del balanceo in situ?',
    a: 'El balanceo en banco se realiza en nuestro taller de CABA: el rotor se desmonta y se trabaja en una máquina equilibradora de alta precisión. Ofrece mayor exactitud y permite una inspección completa del equipo. El balanceo in situ se ejecuta directamente en planta, sin desmontar el equipo, reduciendo el tiempo de parada al mínimo. Baltec realiza ambas modalidades y recomienda la opción más adecuada según el tipo de equipo y la urgencia operativa.',
  },
  {
    q: '¿Qué tipos de equipos pueden balancearse o repararse?',
    a: 'Trabajamos con toda clase de maquinaria rotante industrial: ventiladores centrifugos y axiales, extractores e inyectores de aire, Unidades de Tratamiento de Aire (UTAs), bombas centrífugas y electrobombas, molinos industriales, compresores rotativos, agitadores, generadores y turbinas. Si su equipo no aparece en esta lista, consúltenos igualmente.',
  },
  {
    q: '¿Venden productos, además del servicio?',
    a: `Sí. Además de balancear y reparar equipos, vendemos ${listOf(
      homeCategories.map((c) => inSentence(c.name)),
    )}. En la tienda de este sitio puede ver el catálogo completo, armar su lista y consultar precio y disponibilidad por WhatsApp.`,
    link: { href: STORE_PATH, label: 'Ver productos' },
  },
  {
    q: '¿Qué es la alineación láser y por qué es importante?',
    a: 'La alineación láser es el proceso de alinear con alta precisión los ejes y acoplamientos de equipos rotativos mediante tecnología láser. Un desalineamiento mínimo genera vibración, desgaste acelerado en rodamientos, sellos y acoplamientos, y mayor consumo energético. La alineación láser ofrece exactitud muy superior a los métodos tradicionales (regla, reloj comparador) y se verifica con informe técnico detallado.',
  },
  {
    q: '¿Cada cuánto hay que balancear una máquina rotante?',
    a: 'Se recomienda realizar un balanceo dinámico con cada reparación mayor (cambio de rodamientos, ejes, impulsores o paletas) y cada vez que aparezcan síntomas de vibración anormal, ruido o calentamiento en rodamientos. Un control de vibraciones periódico ayuda a intervenir a tiempo, antes de que se produzca una falla, reduciendo costos de mantenimiento no planificado.',
  },
  {
    q: '¿Bajo qué normas trabajan?',
    a: 'Todos nuestros trabajos de balanceo dinámico se realizan conforme a la norma ISO 21940 (anteriormente ISO 1940-1), que establece las tolerancias de calidad de balanceo para rotores rígidos. Para el control de los niveles de vibración en máquinas tomamos como referencia la norma ISO 10816. El cumplimiento de estas normas garantiza resultados reproducibles, verificables y alineados con estándares internacionales.',
  },
  {
    q: '¿Realizan trabajos en toda el AMBA?',
    a: 'Sí. Nuestro taller está ubicado en Nueva Pompeya, CABA. Realizamos servicios in situ en toda el Área Metropolitana de Buenos Aires (AMBA): zona norte (Pilar, Tigre, Malvinas Argentinas, Don Torcuato), zona oeste (Moreno, La Matanza, Luján), zona sur (Avellaneda, Lanús, Quilmes, Berazategui) y el corredor industrial Zárate-Campana. Consulte disponibilidad para su ubicación.',
  },
  {
    q: '¿Qué incluye el servicio de reparación de UTAs?',
    a: 'Las Unidades de Tratamiento de Aire (UTAs) se reparan en su totalidad en sitio (INSITU) dado que su desmontaje es complejo. El servicio incluye: extracción de ejes en turbinas y provisión de componentes, cambio de rodamientos, cambio de motor, alineación láser, balanceo dinámico INSITU según norma ISO 21940 y control de vibración final. Se emite informe técnico de cada intervención.',
  },
  {
    q: '¿Cuánto tiempo lleva un servicio de balanceo in situ?',
    a: 'Depende del tipo y tamaño del equipo. Un balanceo dinámico in situ de un ventilador o extractor industrial típicamente se completa en 4 a 8 horas de trabajo en planta, sin necesidad de desmontar el equipo. Coordinamos los trabajos para minimizar las paradas de producción y atendemos urgencias con disponibilidad rápida.',
  },
  {
    q: '¿Cómo solicitar un presupuesto?',
    a: 'Puede contactarnos por teléfono al 011 4919-9922, por WhatsApp al 15 3574-4732 o mediante el formulario de contacto de esta página. Atendemos de lunes a viernes de 8:00 a 12:00 y de 13:00 a 17:00. Para urgencias respondemos el mismo día.',
  },
];
