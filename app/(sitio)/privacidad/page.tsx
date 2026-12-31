import { meta } from '@/lib/meta';
import { CONECTADO } from '@/lib/conexion';
import { SITIO } from '@/lib/sitio';
export const metadata = meta('Política de privacidad | Yapaweb', 'Qué datos usa el sitio de Yapaweb, para qué y cómo ejercer tus derechos.', '/privacidad/');
export default function P() { return (<article className="legal-texto marco sin-hero"><h1>Política de privacidad</h1><p>Actualizada el 31 de diciembre de 2026.</p>
  <h2>Quién es responsable</h2><p>{SITIO.responsable}, a cargo de Yapaweb, en Moquegua, Perú. Contacto: WhatsApp {SITIO.whatsappVisible}.</p>
  <h2>Qué datos usamos</h2><p>Los que escribes en el cotizador: nombre, negocio, celular, rubro y descripción de tu proyecto. {CONECTADO ? 'Al terminar la cotización se guardan en nuestra base de datos, alojada en Supabase, y solo Yapaweb puede verlos. Si contratas, guardamos también tu correo, DNI o RUC, el avance de tu proyecto y tus pagos. No guardamos datos de tarjetas.' : 'Este sitio no los guarda en una base de datos. Se quedan en tu navegador hasta que tú decides enviarlos por WhatsApp.'}</p>
  <h2>Para qué los usamos</h2><p>Para responderte, preparar tu cotización y, si contratas, desarrollar tu proyecto. No los vendemos ni los compartimos con fines publicitarios.</p>
  <h2>WhatsApp y sitios de terceros</h2><p>Al enviar tu solicitud, el mensaje se transmite por WhatsApp y se rige también por sus políticas. La opción «En vivo» del portafolio carga el sitio original del proyecto, que puede usar sus propias cookies.</p>
  <h2>Cookies</h2><p>Este sitio no usa cookies de publicidad ni de seguimiento.{CONECTADO && ' Si entras al área de clientes, tu navegador guarda la sesión para que no tengas que ingresar cada vez.'}</p>
  <h2>Tus derechos</h2><p>Puedes pedir acceso, rectificación, cancelación u oposición sobre tus datos, según la Ley 29733 de Protección de Datos Personales. Escríbenos por WhatsApp y te responderemos.</p></article>); }
