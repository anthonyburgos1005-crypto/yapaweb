import Link from 'next/link';
import { Cierre } from '@/components/Bloques';
import { ModeloPanel } from '@/components/ModeloPanel';
import { meta } from '@/lib/meta';
import { calcular, PLANES, soles } from '@/lib/precios';
export const metadata = meta('Panel de ventas y control de stock para tu tienda | Yapaweb', 'Prueba un modelo del panel: registra una venta, cobra un pedido y mira tu stock y tus reportes. Tienda virtual más panel a S/ 680, en 3 cuotas.', '/panel-de-ventas/');
const DUDAS = [
  ['¿Cuánto vendí hoy?', 'Se suman las ventas de tu local y las de tu web. Las ves por día y por mes.'],
  ['¿Qué se me está acabando?', 'Cada venta descuenta el stock. El panel te avisa cuando queda poco de un producto.'],
  ['¿Quién me falta cobrar?', 'Cada pedido dice si está pendiente, pagado o entregado.'],
  ['¿Cómo cambio un precio?', 'Entras, escribes el precio nuevo y se actualiza en tu tienda.'],
];
export default function P() {
  const r = calcular('panel', 'com');
  return (<div className="sin-hero"><header className="portada marco"><h1>Prueba tu panel de ventas</h1><p>Es una pantalla privada para ti y tu equipo. Este modelo usa datos inventados: toca todo, no se rompe nada.</p></header>
    <section className="marco" aria-label="Modelo del panel de ventas"><ModeloPanel /></section>
    <section className="caso marco" aria-labelledby="t-dudas"><div><h2 id="t-dudas" data-rev="">Lo que te responde cada día</h2><p className="grande" data-rev="">Sin cuadernos ni cuentas a fin de mes.</p></div><dl>{DUDAS.map(([t, d]) => <div key={t} data-rev=""><dt>{t}</dt><dd>{d}</dd></div>)}</dl></section>
    <section className="precio-panel" aria-labelledby="t-precio"><div className="marco"><div><h2 id="t-precio" data-rev="">Tienda y panel por {soles(r.total)}</h2><p className="grande" data-rev="">En 3 cuotas: {r.cuotas.map(soles).join(' + ')}.</p>
        <div className="acciones" data-rev=""><Link className="boton lima" href="/cotizador/?plan=panel&dominio=com">Cotizar con panel</Link></div></div>
      <div><ul data-rev=""><li>Tu tienda virtual completa</li><li>Dominio .com y hosting por 1 año</li><li>3 usuarios para tu equipo</li><li>Una capacitación para usarlo</li><li>Hasta 50 productos cargados</li></ul>
        <p data-rev="">Lista en {PLANES.panel.entrega}. Este es un modelo: el diseño final lleva tu logo y tus colores. El pago con Yape, Plin o transferencia lo confirmas tú.</p></div></div></section>
    <Cierre titulo="¿Te imaginas el tuyo?" texto="Cuéntanos cómo vendes hoy y te decimos si el panel te conviene." /></div>);
}
