import { PLANES } from '@/lib/precios';
const F: [string, 0 | 1 | 2][] = [['Diseño con tu logo y colores', 0], ['Productos con foto y precio', 0], ['Pedidos a tu WhatsApp', 0], ['Mapa, horario y redes sociales', 0], ['Carrito, buscador y categorías', 1], ['Zonas y costo de delivery', 1], ['Pago con Yape, Plin o transferencia', 1], ['Cambias tus precios tú', 1], ['Registro de ventas de la web y el local', 2], ['Stock que se descuenta solo', 2], ['Reporte por día y por mes', 2], ['3 usuarios y capacitación', 2]];
const P = [PLANES.web, PLANES.tienda, PLANES.panel];
/** Tabla que compara los tres planes. `F` indica desde qué plan se incluye cada cosa. */
export function Comparar() {
  return (<section className="comparar marco" aria-labelledby="t-comparar"><h2 id="t-comparar" data-rev="">Compara los tres planes</h2>
    <table><thead><tr><th scope="col"><span className="oculto">Qué incluye</span></th>{P.map((p) => <th scope="col" key={p.nombre}>{p.nombre}</th>)}</tr></thead>
      <tbody>{F.map(([t, d]) => <tr key={t}><th scope="row">{t}</th>{P.map((p, i) => <td key={p.nombre} className={i >= d ? 'si' : ''}>{i >= d ? 'Sí' : 'No'}</td>)}</tr>)}</tbody></table></section>);
}
