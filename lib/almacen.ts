import type { SupabaseClient } from '@supabase/supabase-js';
import { CONECTADO, SUPABASE_CLAVE, SUPABASE_URL } from './conexion';
import type { Datos, ProyectoNuevo, Tabla } from './gestion';

export type Sesion = { correo: string; admin: boolean };
export interface Almacen {
  sesion(): Promise<Sesion | null>;
  entrar(correo: string, clave: string): Promise<Sesion>;
  salir(): Promise<void>;
  cambiarClave(clave: string): Promise<void>;
  leer(): Promise<Datos>;
  crear(t: Tabla, fila: Record<string, unknown>): Promise<void>;
  cambiar(t: Tabla, id: string, cambios: Record<string, unknown>): Promise<void>;
  borrar(t: Tabla, id: string): Promise<void>;
  crearProyecto(p: ProyectoNuevo): Promise<string>;
}
const TABLAS: Tabla[] = ['clientes', 'solicitudes', 'proyectos', 'cobros', 'novedades'];

function explicar(e: { message?: string; code?: string; status?: number }): Error {
  const m = e.message ?? '';
  if (/invalid login/i.test(m)) return new Error('El correo o la contraseña no coinciden.');
  if (/not confirmed/i.test(m)) return new Error('Este correo todavía no está confirmado.');
  if (e.code === '23505') return new Error('Ya hay un cliente con ese correo.');
  if (e.code === '23503') return new Error('No se puede borrar: este cliente tiene proyectos.');
  if (e.code === '23514') return new Error('Hay un dato mal escrito. Revisa el celular, el correo y los montos.');
  if (/should be different/i.test(m)) return new Error('Usa una contraseña distinta de la actual.');
  if (e.status === 429) return new Error('Demasiados intentos. Espera unos minutos.');
  if (/fetch|network/i.test(m)) return new Error('No hay conexión. Revisa tu internet y vuelve a intentar.');
  return new Error('No se pudo completar. Vuelve a intentar en un momento.');
}

function nube(): Almacen {
  let c: SupabaseClient | null = null;
  const cli = async () => (c ??= (await import('@supabase/supabase-js')).createClient(SUPABASE_URL, SUPABASE_CLAVE));
  const quien = async (id: string, correo: string): Promise<Sesion> => {
    const { data, error } = await (await cli()).from('administradores').select('id').eq('id', id);
    if (error) throw explicar(error);
    return { correo, admin: data.length > 0 };
  };
  return {
    async sesion() { const { data } = await (await cli()).auth.getSession(); const u = data.session?.user; return u ? quien(u.id, u.email ?? '') : null; },
    async entrar(email, password) { const { data, error } = await (await cli()).auth.signInWithPassword({ email, password }); if (error) throw explicar(error); return quien(data.user.id, data.user.email ?? email); },
    async salir() { await (await cli()).auth.signOut({ scope: 'local' }); },
    async cambiarClave(password) { const { error } = await (await cli()).auth.updateUser({ password }); if (error) throw explicar(error); },
    async leer() {
      const s = await cli();
      const todas = await Promise.all(TABLAS.map(async (t) => {
        const filas: unknown[] = [];
        for (let i = 0; ; i += 1000) { // la base entrega de 1000 en 1000
          const { data, error } = await s.from(t).select('*').order('creado', { ascending: false }).order('id').range(i, i + 999);
          if (error) throw explicar(error);
          filas.push(...data); if (data.length < 1000) return [t, filas];
        }
      }));
      return Object.fromEntries(todas) as Datos;
    },
    async crear(t, fila) { const { error } = await (await cli()).from(t).insert(fila); if (error) throw explicar(error); },
    async cambiar(t, id, cambios) { const { data, error } = await (await cli()).from(t).update(cambios).eq('id', id).select('id'); if (error) throw explicar(error); if (!data.length) throw new Error('No se guardó: tu cuenta no tiene permiso.'); },
    async borrar(t, id) { const { data, error } = await (await cli()).from(t).delete().eq('id', id).select('id'); if (error) throw explicar(error); if (!data.length) throw new Error('No se borró: tu cuenta no tiene permiso.'); },
    async crearProyecto(p) {
      const { data, error } = await (await cli()).rpc('crear_proyecto', { p_cliente_id: p.clienteId, p_cliente: p.cliente, p_proyecto: p.proyecto, p_cobros: p.cobros, p_solicitud: p.solicitudId });
      if (error) throw explicar(error); return data as string;
    },
  };
}

/** La demostración se carga aparte. En la web publicada, este bloque y sus datos inventados no existen. */
const demo: Almacen | null = process.env.NEXT_PUBLIC_DEMO === '1'
  ? new Proxy({} as Almacen, { get: (_, k: keyof Almacen) => async (...a: unknown[]) => ((await import('./demo')).demo()[k] as (...x: unknown[]) => unknown)(...a) })
  : null;
export const almacen: Almacen | null = demo ? demo : CONECTADO ? nube() : null;

/** Guarda una solicitud del cotizador. No usa la librería completa para que la web pública siga ligera. */
export async function enviarSolicitud(fila: Record<string, unknown>) {
  if (demo) return demo.crear('solicitudes', { ...fila, estado: 'nueva' });
  const r = await fetch(`${SUPABASE_URL}/rest/v1/solicitudes`, { method: 'POST', headers: { apikey: SUPABASE_CLAVE, 'Content-Type': 'application/json', Prefer: 'return=minimal' }, body: JSON.stringify(fila), signal: AbortSignal.timeout(12000) });
  if (!r.ok) throw new Error(`No se guardó (${r.status})`);
}
