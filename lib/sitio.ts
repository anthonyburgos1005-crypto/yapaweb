import { calcular, DOMINIO, MANTENIMIENTO, PRODUCTOS_BASE, RENOVACION, soles, type PlanId } from './precios.ts';

export const SITIO = {
  nombre: 'Yapaweb', dominio: 'yapaweb.com', url: process.env.NEXT_PUBLIC_URL || 'https://yapaweb.com',
  lema: 'Más que una página web.', responsable: 'Anthony Burgos Turpo',
  whatsapp: '51961065539', whatsappVisible: '961 065 539',
  correo: '', // Pendiente: cuando exista, por ejemplo hola@yapaweb.com, escríbelo aquí y aparecerá en la web.
  redes: [] as { nombre: string; url: string }[], // Pendiente: agrega aquí tus redes oficiales.
};
export const wa = (texto: string) => `https://wa.me/${SITIO.whatsapp}?text=${encodeURIComponent(texto)}`;
export const SALUDO = 'Hola, Yapaweb. Estoy interesado en una página web para mi negocio y quisiera recibir información.';

export const MENU = [
  { t: 'Planes', h: '/planes/' }, { t: 'Panel de ventas', h: '/panel-de-ventas/' }, { t: 'Proyectos', h: '/proyectos/' }, { t: 'Servicios', h: '/servicios/' },
  { t: 'Nosotros', h: '/nosotros/' }, { t: 'Contacto', h: '/contacto/' },
];

export type Proyecto = {
  id: string; nombre: string; sector: string; ciudad: string; url: string; visible: string; fondo: string;
  resumen: string; reto: string; detalle: { t: string; d: string }[]; plan: PlanId;
};
// Descripciones escritas a partir de lo que muestra cada sitio (revisado el 31/12/2026).
export const PROYECTOS: Proyecto[] = [
  { id: 'hoteles-sagitario', nombre: 'Hoteles Sagitario', sector: 'Hotelería', ciudad: 'Moquegua', url: 'https://hotelessagitario.com', visible: 'hotelessagitario.com', fondo: '#1B2733', plan: 'web',
    resumen: 'Tres sedes, cada habitación con su foto y su precio, y una solicitud de reserva que llega por WhatsApp.',
    reto: 'Un huésped quiere saber tres cosas: dónde queda, cómo es la habitación y cuánto cuesta. El sitio responde las tres antes de pedirle un dato.',
    detalle: [
      { t: 'Dos entradas', d: 'Al llegar, el visitante elige si viene como huésped o como empresa.' },
      { t: 'Tarifario por sede', d: 'Cada una de las tres sedes muestra sus habitaciones, precios por noche y cómo llegar.' },
      { t: 'Galería con filtro', d: 'Las fotos de las habitaciones se filtran por sede.' },
      { t: 'Solicitud de reserva', d: 'El formulario arma el pedido con fechas, sede y huéspedes, y lo envía por WhatsApp.' }] },
  { id: 'silvia-salas', nombre: 'Silvia Salas Joyería', sector: 'Joyería', ciudad: 'Perú', url: 'https://joyeriasilviasalas.pe/', visible: 'joyeriasilviasalas.pe', fondo: '#F1DADF', plan: 'tienda',
    resumen: 'Una colección de joyas con página propia para cada pieza, bolsa de compra y pedido en un solo mensaje.',
    reto: 'Una joya se vende por el detalle. Aquí la fotografía manda y el texto acompaña, con una paleta suave que no compite con las piezas.',
    detalle: [
      { t: 'Colección por categorías', d: 'Anillos, aretes, pulseras, collares, charms, conjuntos y línea para varones.' },
      { t: 'Ficha por joya', d: 'Cada pieza tiene su propia dirección, con foto y descripción.' },
      { t: 'Bolsa y favoritos', d: 'La clienta reúne sus piezas y envía el pedido completo por WhatsApp.' },
      { t: 'Buscador', d: 'Encuentra una joya por su nombre desde cualquier parte del sitio.' }] },
  { id: 'suplementos-mqg', nombre: 'Suplementos MQG', sector: 'Suplementos', ciudad: 'Moquegua e Ilo', url: 'https://suplementosmqg.com', visible: 'suplementosmqg.com', fondo: '#F6A81C', plan: 'panel',
    resumen: 'Tienda con dos sedes, más de cien productos, carrito, combos y premios para que el cliente vuelva.',
    reto: 'Muchos productos, dos ciudades y promociones que cambian. El sitio pregunta la sede primero y desde ahí muestra el stock y el delivery que corresponden.',
    detalle: [
      { t: 'Compra por sede', d: 'Moquegua e Ilo tienen su propia disponibilidad, delivery y WhatsApp.' },
      { t: 'Carrito y combos', d: 'Los descuentos y regalos se calculan mientras el cliente arma su pedido.' },
      { t: 'Ruleta y tarjeta', d: 'Cada compra pagada da un giro y suma un sello con descuento en la quinta y la décima.' },
      { t: 'Buscador y catálogo', d: 'Proteínas, creatinas, ganadores, quemadores y preentrenos, con su precio.' }] },
  { id: 'la-gran-alameda', nombre: 'La Gran Alameda', sector: 'Restaurante y eventos', ciudad: 'Moquegua', url: 'https://lagranalameda.com/', visible: 'lagranalameda.com', fondo: '#CBB27C', plan: 'web',
    resumen: 'Un restaurante y un salón de eventos en la misma casa, cada uno con su propia puerta de entrada.',
    reto: 'Dos negocios bajo un mismo techo. La portada se divide en dos y cada visitante sigue el camino que le interesa.',
    detalle: [
      { t: 'Portada doble', d: 'Una mitad lleva al restaurante; la otra, al salón de eventos.' },
      { t: 'Carta interactiva', d: 'Se elige plato por plato y el pedido se envía por WhatsApp, para delivery o junto con la reserva.' },
      { t: 'Consulta de eventos', d: 'Fecha, tipo de celebración y número de personas en un solo mensaje.' },
      { t: 'Carta en PDF', d: 'La carta completa también se puede descargar.' }] },
];

export const PLANES_INFO: { id: PlanId; para: string; ideal: string; incluye: string[] }[] = [
  { id: 'web', para: 'Quiero que me encuentren y me escriban', ideal: 'restaurantes, hoteles y servicios', incluye: ['Diseño con tu logo y colores', 'Productos o servicios con foto y precio', 'Pedidos directo a tu WhatsApp', 'Mapa, horario y redes sociales'] },
  { id: 'tienda', para: 'Quiero que hagan su pedido en mi web', ideal: 'ropa, regalos, joyas y comida', incluye: ['Todo lo de la página web', 'Carrito, buscador y categorías', 'Zonas y costo de delivery', 'Yape, Plin o transferencia, con confirmación manual', 'Hoja sencilla para cambiar productos y precios'] },
  { id: 'panel', para: 'Quiero vender y controlar mi stock', ideal: 'tiendas con local y muchos productos', incluye: ['Todo lo de la tienda virtual', 'Ventas de la web y del local', 'Stock que se descuenta solo y te avisa', 'Pedidos: pendiente, pagado, entregado', 'Reporte de ventas por día y por mes', '3 usuarios y una capacitación'] },
];

// Extras reales de la cotización, por plan.
export const YAPAS: { t: string; en: PlanId[] }[] = [
  { t: 'Boceto antes de pagar', en: ['web', 'tienda', 'panel'] }, { t: 'Pedidos por WhatsApp', en: ['web', 'tienda', 'panel'] },
  { t: 'Perfecta en celular', en: ['web', 'tienda', 'panel'] }, { t: 'Hasta 50 productos cargados', en: ['web', 'tienda', 'panel'] },
  { t: 'Primer mes de soporte', en: ['web', 'tienda', 'panel'] }, { t: '3 cuotas sin intereses', en: ['web', 'tienda', 'panel'] },
  { t: 'Hoja para cambiar precios', en: ['tienda', 'panel'] }, { t: 'Zonas de delivery', en: ['tienda', 'panel'] },
  { t: 'Dominio .com por 1 año', en: ['panel'] }, { t: 'Capacitación', en: ['panel'] }, { t: '3 usuarios', en: ['panel'] },
];

export const PASOS = [
  { t: 'Conversamos', d: 'Nos cuentas qué vendes y a quién. Eliges la opción que te conviene.' },
  { t: 'Nos envías tu material', d: 'Logo, fotos, precios y datos de tu negocio. Las fotos las pones tú, listas para usar.' },
  { t: 'Ves un boceto', d: 'Te mostramos una versión previa de tu página antes de que pagues.' },
  { t: 'Empieza el desarrollo', d: 'Si apruebas el boceto, pagas la primera cuota y construimos tu página.' },
  { t: 'Revisas y ajustas', d: 'Tienes hasta 2 rondas de ajustes antes de publicar.' },
  { t: 'Publicamos', d: 'Tu página sale a internet con su dominio y su candado de seguridad.' },
  { t: 'Te acompañamos', d: `El primer mes de soporte está incluido. Después, el mantenimiento es de ${soles(MANTENIMIENTO)} al mes.` },
];

export type Servicio = { id: string; t: string; d: string; items: string[]; precio: string; captura?: string; cta: string };
export const SERVICIOS: Servicio[] = [
  { id: 'web', t: 'Páginas web', d: 'La cara de tu negocio en internet: clara, rápida y fácil de encontrar.', items: ['Páginas para negocios', 'Páginas para empresas', 'Páginas de una sola campaña', 'Portafolios de tu trabajo', 'Catálogos con precios'], precio: `Desde ${soles(300)}`, captura: 'hoteles-sagitario', cta: 'Quiero una página web' },
  { id: 'tiendas', t: 'Tiendas virtuales', d: 'Tu cliente elige, arma su carrito y te llega el pedido completo.', items: ['Catálogo con buscador', 'Carrito de compras', 'Zonas de delivery', 'Pedidos ordenados', 'Control de stock, con el panel'], precio: `Desde ${soles(450)}`, captura: 'suplementos-mqg', cta: 'Quiero una tienda virtual' },
  { id: 'sistemas', t: 'Sistemas a medida', d: 'Cuando el cuaderno o el Excel ya no te alcanzan para manejar el negocio.', items: ['Paneles de control', 'Reservas en línea', 'Usuarios con permisos', 'Seguimiento por GPS', 'Aplicaciones web'], precio: 'Se cotiza según el alcance', cta: 'Quiero un sistema' },
  { id: 'automatizacion', t: 'Automatización e IA', d: 'Menos tareas repetidas y respuestas más rápidas para tus clientes.', items: ['Respuestas automáticas', 'Asistentes que atienden consultas', 'Sistemas conectados entre sí', 'Tareas que se hacen solas'], precio: 'Se cotiza según el alcance', cta: 'Quiero automatizar' },
  { id: 'marca', t: 'Marca y diseño', d: 'Que tu negocio se reconozca igual en la web, en el local y en tus redes.', items: ['Logotipos', 'Colores y letras de tu marca', 'Diseño de pantallas y sistemas', 'Retoque de fotos de producto'], precio: 'Se cotiza según el alcance', captura: 'silvia-salas', cta: 'Quiero mejorar mi marca' },
  { id: 'soporte', t: 'Mantenimiento', d: 'Tu página al día, funcionando y con alguien a quien escribirle.', items: ['Soporte por WhatsApp', 'Revisión del sitio', 'Hasta 2 cambios al mes', 'Dominio y hosting'], precio: `${soles(MANTENIMIENTO)} al mes`, cta: 'Quiero mantenimiento' },
];

export const PREGUNTAS = [
  { p: '¿Qué es el dominio y el hosting?', r: 'El dominio es tu dirección en internet, como tunegocio.com. El hosting es el espacio donde vive tu página para que abra a toda hora. Los dos se pagan por año.' },
  { p: '¿Qué es el panel de ventas?', r: 'Es una pantalla privada para ti y tu equipo. Ahí registras ventas, ves tu stock y sigues tus pedidos. Puedes probar un modelo en esta web, en la sección Panel de ventas.' },
  { p: '¿Cuánto cuesta una página web?', r: `La página web cuesta ${soles(300)} y la tienda virtual ${soles(450)}, sin dominio. La tienda con panel de ventas cuesta ${soles(calcular('panel', 'com').total)} e incluye dominio .com y hosting por 1 año.` },
  { p: '¿Puedo pagar en partes?', r: 'Sí. Puedes pagar en 3 cuotas sin intereses: la primera al aprobar el boceto, la segunda un mes después y la tercera al mes siguiente. Aceptamos Yape, Plin y transferencia.' },
  { p: '¿Veo algo antes de pagar?', r: 'Sí. Te mostramos un boceto o versión previa de tu página. Si no te convence, no pagas nada.' },
  { p: '¿Cuánto demora?', r: 'La página web, de 5 a 7 días. La tienda virtual, de 7 a 10 días. La tienda con panel, de 2 a 3 semanas. El plazo empieza cuando recibimos la primera cuota y toda tu información.' },
  { p: '¿Qué pasa con el dominio?', r: `El dominio con hosting por 1 año cuesta ${soles(DOMINIO.com)} si es .com o ${soles(DOMINIO.pe)} si es .pe. Desde el segundo año, la renovación cuesta ${soles(RENOVACION.com)} o ${soles(RENOVACION.pe)}. Te avisamos 30 días antes.` },
  { p: '¿Toman las fotos de mis productos?', r: 'No. Las fotos las entregas tú, listas para usar. Si necesitas retocarlas, lo cotizamos aparte.' },
  { p: '¿Cuántos productos puedo tener?', r: `Incluimos hasta ${PRODUCTOS_BASE} productos. Cada 30 productos más cuestan S/ 10.` },
  { p: '¿Puedo cobrar con tarjeta en mi página?', r: 'Los planes incluyen Yape, Plin y transferencia con confirmación manual. Conectar una pasarela de pago con tarjeta se cotiza aparte.' },
];
