import type { Almacen, Sesion } from './almacen';
import { ejemplo } from './ejemplo';
import type { Datos, Tabla } from './gestion';

/** Datos de ejemplo en este navegador, para probar el panel sin conectar nada. */
export function demo(): Almacen {
  const K = 'yapaweb-demo';
  const todo = (): Datos => { const g = localStorage.getItem(K); if (g) return JSON.parse(g); const d = ejemplo(); localStorage.setItem(K, JSON.stringify(d)); return d; };
  const guardar = (d: Datos) => localStorage.setItem(K, JSON.stringify(d));
  const quien = (): Sesion | null => JSON.parse(sessionStorage.getItem(K) ?? 'null');
  const nueva = (f: object) => ({ id: crypto.randomUUID(), creado: new Date().toISOString(), ...f });
  return {
    async sesion() { return quien(); },
    async entrar(correo) { const s = { correo, admin: correo.startsWith('dueno') }; sessionStorage.setItem(K, JSON.stringify(s)); return s; },
    async salir() { sessionStorage.removeItem(K); },
    async cambiarClave() { throw new Error('En la demostración no se cambia la contraseña.'); },
    async leer() {
      const d = todo(), s = quien(); if (s?.admin) return d;
      const clientes = d.clientes.filter((c) => c.correo === s?.correo), proyectos = d.proyectos.filter((p) => clientes.some((c) => c.id === p.cliente_id));
      const mio = (x: { proyecto_id: string }) => proyectos.some((p) => p.id === x.proyecto_id);
      return { clientes, proyectos, solicitudes: [], cobros: d.cobros.filter(mio), novedades: d.novedades.filter(mio) };
    },
    async crear(t, fila) { const d = todo(); (d[t] as unknown[]).unshift(nueva(fila)); guardar(d); },
    async cambiar(t, id, cambios) { const d = todo(); Object.assign((d[t] as { id: string }[]).find((x) => x.id === id)!, cambios); guardar(d); },
    async borrar(t, id) {
      const d = todo();
      if (t === 'clientes' && d.proyectos.some((p) => p.cliente_id === id)) throw new Error('No se puede borrar: este cliente tiene proyectos.');
      (d as Record<Tabla, { id: string }[]>)[t] = (d[t] as { id: string }[]).filter((x) => x.id !== id); guardar(d);
    },
    async crearProyecto(p) {
      const d = todo(); let cid = p.clienteId;
      if (!cid) { if (p.cliente!.correo && d.clientes.some((c) => c.correo === p.cliente!.correo)) throw new Error('Ya hay un cliente con ese correo.'); const c = nueva(p.cliente!); d.clientes.unshift(c as never); cid = c.id; }
      const y = nueva({ ...p.proyecto, cliente_id: cid, etapa: 2, url: null }); d.proyectos.unshift(y as never);
      d.cobros.push(...p.cobros.map((c) => nueva({ ...c, proyecto_id: y.id, pagado: null, medio: null }) as never));
      const s = d.solicitudes.find((x) => x.id === p.solicitudId); if (s) s.estado = 'ganada';
      guardar(d); return y.id;
    },
  };
}
