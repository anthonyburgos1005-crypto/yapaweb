'use client';
import { diaDe, dinero, ETAPAS, fechaCorta, suma } from '@/lib/gestion';
import { wa } from '@/lib/sitio';
import { nombrePlan, Plazo, Tarjeta, Titulo, usePanel, Vacio } from './Piezas';
const QUE = ['Definimos juntos lo que necesitas.', 'Envíanos tu logo, fotos, textos y precios.', 'Te mostramos una versión previa. Pagas solo si la apruebas.', 'Estamos construyendo tu página.', 'Revisa el avance. Incluye hasta 2 rondas de ajustes.', 'Estamos poniendo tu página en línea.', 'Tu página está publicada. Seguimos contigo para lo que necesites.'];
export function MiProyecto() {
  const { d } = usePanel();
  if (!d.proyectos.length) return <><Titulo t="Mi proyecto" /><Tarjeta t="Aún no vemos un proyecto"><Vacio>Tu cuenta todavía no está unida a un proyecto. Escríbenos y lo revisamos.</Vacio><div><a className="btn lleno" href={wa('Hola, Yapaweb. Entré al área de clientes y no veo mi proyecto.')} target="_blank" rel="noopener">Escribir por WhatsApp</a></div></Tarjeta></>;
  const negocio = d.clientes[0]?.negocio ?? '';
  return <>{d.proyectos.map((p, n) => {
    const cobros = d.cobros.filter((c) => c.proyecto_id === p.id).sort((a, b) => (a.vence ?? '9999').localeCompare(b.vence ?? '9999')), falta = suma(cobros.filter((c) => !c.pagado)), notas = d.novedades.filter((x) => x.proyecto_id === p.id);
    const T = n ? 'h2' : 'h1';
    return <div className="mio" key={p.id}><header className="titulo"><div><T tabIndex={-1}>{negocio}</T><p>{nombrePlan(p.plan)}. {QUE[p.etapa]}</p></div><div className="fila">{p.url && <a className="btn" href={p.url} target="_blank" rel="noopener">Ver mi página</a>}<a className="btn lleno" href={wa(`Hola, Yapaweb. Tengo una consulta sobre la página de ${negocio}.`)} target="_blank" rel="noopener">Hacer una consulta</a></div></header>
      <ol className="etapas" aria-label="Etapas">{ETAPAS.map((e, i) => <li key={e} className={i < p.etapa ? 'si' : i === p.etapa ? 'si ahora' : ''} aria-current={i === p.etapa ? 'step' : undefined}><i />{e}</li>)}</ol>
      <div className="dos"><Tarjeta t="Novedades">{notas.length ? <ul className="notas">{notas.map((x) => <li key={x.id}><p>{x.texto}</p><time>{fechaCorta(diaDe(x.creado))}</time></li>)}</ul> : <Vacio>Aquí verás cada avance de tu página.</Vacio>}</Tarjeta>
        <Tarjeta t="Mis pagos" extra={<span className="num">{falta ? <>Falta <b>{dinero(falta)}</b></> : 'Todo pagado'}</span>}><ul className="lista">{cobros.map((c) => <li key={c.id}><div><b>{c.concepto}</b><Plazo c={c} /></div><strong className="num">{dinero(c.monto)}</strong></li>)}</ul>{falta > 0 && <p className="gris">Paga por Yape, Plin o transferencia y envíanos la constancia por WhatsApp.</p>}{p.renueva && <p className="gris">Tu dominio y hosting se renuevan el {fechaCorta(p.renueva)}.</p>}</Tarjeta></div></div>;
  })}</>;
}
