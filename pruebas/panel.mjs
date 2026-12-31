// Prueba el panel de punta a punta. Usa out-demo (npm run demo) y out-nube (npm run prueba:nube), con la base real en PGlite haciendo de Supabase.
import { chromium } from 'playwright-core'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { spawn } from 'node:child_process'; import { PGlite } from '@electric-sql/pglite';
const srv = [['out-demo', 4331], ['out-nube', 4332]].map(([d, p]) => spawn(process.execPath, ['tools/servir.mjs', d, p]));
const D = 'http://localhost:4331', N = 'http://localhost:4332'; fs.mkdirSync('capturas/panel', { recursive: true });
const db = new PGlite();
await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth; grant usage on schema auth, public to anon, authenticated; create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid',true),'')::uuid $$;`);
await db.exec(fs.readFileSync('supabase/migrations/0001_inicio.sql', 'utf8'));
const U = { 'dueno@prueba.test': '00000000-0000-0000-0000-00000000000a', 'ana@prueba.test': '00000000-0000-0000-0000-0000000000c1', 'otra@prueba.test': '00000000-0000-0000-0000-0000000000c2' };
for (const [e, i] of Object.entries(U)) await db.query('insert into auth.users values ($1,$2,now())', [i, e]); await db.query('insert into administradores values ($1)', [U['dueno@prueba.test']]);
const TS = ['administradores', 'clientes', 'solicitudes', 'proyectos', 'cobros', 'novedades'];
async function supabase(route) {
  const q = route.request(), u = new URL(q.url()), h = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  const ok = (b, status = 200) => route.fulfill({ status, headers: h, contentType: 'application/json', body: b === undefined ? '' : JSON.stringify(b) });
  if (q.method() === 'OPTIONS') return ok(undefined, 204);
  if (u.pathname === '/auth/v1/token') { const { email, password } = q.postDataJSON(); if (password !== 'clave-de-prueba') return ok({ code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400);
    const user = { id: U[email], email, aud: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: '' }, exp = Math.floor(Date.now() / 1e3) + 3600; return ok({ access_token: `e30.${Buffer.from(JSON.stringify({ sub: U[email], exp })).toString('base64url')}.x`, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: exp, user }); }
  if (u.pathname.startsWith('/auth/')) return ok({}, 200);
  const tok = (q.headers().authorization ?? '').replace('Bearer ', ''), uid = tok.startsWith('e30.') ? JSON.parse(Buffer.from(tok.split('.')[1], 'base64url')).sub : '';
  const t = u.pathname.split('/').pop(), id = u.searchParams.get('id')?.replace('eq.', ''), f = q.postData() ? q.postDataJSON() : null;
  try { const rows = await db.transaction(async (x) => {
      await x.query(`select set_config('app.uid',$1,true)`, [uid]); await x.exec(`set local role ${uid ? 'authenticated' : 'anon'}`);
      const run = async (s, p = []) => (await x.query(`with r as (${s}) select coalesce(json_agg(r),'[]') j from r`, p)).rows[0].j;
      if (u.pathname.includes('/rpc/')) { const k = Object.keys(f); return (await x.query(`select crear_proyecto(${k.map((n, i) => `${n} => $${i + 1}`)}) v`, k.map((n) => (f[n] && typeof f[n] === 'object' ? JSON.stringify(f[n]) : f[n])))).rows[0].v; }
      if (!TS.includes(t)) throw Error('tabla ' + t);
      const k = f && Object.keys(f), v = f && Object.values(f);
      if (q.method() === 'GET') return run(`select * from ${t} ${id ? 'where id=$1' : ''}`, id ? [id] : []);
      if (q.method() === 'POST') { await x.query(`insert into ${t} (${k}) values (${k.map((_, i) => '$' + (i + 1))})`, v); return []; }
      if (q.method() === 'PATCH') return (await x.query(`update ${t} set ${k.map((n, i) => `${n}=$${i + 2}`)} where id=$1 returning id`, [id, ...v])).rows;
      return (await x.query(`delete from ${t} where id=$1 returning id`, [id])).rows; });
    return ok(rows, q.method() === 'POST' && !u.pathname.includes('/rpc/') ? 201 : 200);
  } catch (e) { return ok({ code: e.code, message: e.message }, 400); }
}
const b = await chromium.launch({ channel: 'msedge' }).catch(() => chromium.launch({ channel: 'chrome' }));
let mal = 0; const prueba = async (n, f) => { try { await f(); console.log('ok  ', n); } catch (e) { mal++; console.log('MAL ', n, '\n     ', e.message.split('\n').slice(0, 5).join(' ')); } };
const abrir = async (o = {}) => { const c = await b.newContext({ viewport: { width: 1440, height: 900 }, ...o }); c.setDefaultTimeout(8000); await c.route('http://127.0.0.1:54321/**', supabase); const p = await c.newPage(); p.fallos = []; p.on('pageerror', (e) => p.fallos.push(e.message)); p.on('console', (m) => m.type() === 'error' && p.fallos.push(m.text())); p.on('dialog', (x) => x.accept()); return p; };
const cel = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, desb = (p) => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
const entrar = async (p, correo, clave = 'clave-de-prueba') => { await p.goto(N + '/panel/'); await p.getByLabel('Correo').fill(correo); await p.getByLabel('Contraseña').fill(clave); await p.getByRole('button', { name: 'Entrar' }).click(); };
const h1 = (p, t) => p.getByRole('heading', { level: 1, name: t }).waitFor();
await Promise.all([
  ...[['pc', {}], ['tablet', { viewport: { width: 768, height: 1024 } }], ['cel', cel]].map(([n, o]) => prueba(`demostración: todas las vistas sin errores ni desborde (${n})`, async () => {
    const p = await abrir(o); await p.goto(D + '/panel/'); await p.getByRole('button', { name: 'Como dueño' }).click(); await h1(p, 'Resumen');
    for (const [r, t] of [['', 'Resumen'], ['solicitudes', 'Solicitudes'], ['proyectos', 'Proyectos'], ['proyectos/ej-1', 'Cafetería de ejemplo'], ['proyectos/nuevo/s1', 'Nuevo proyecto'], ['cobros', 'Cobros'], ['clientes', 'Clientes'], ['clientes/cej-1', 'Cafetería de ejemplo'], ['cuenta', 'Mi cuenta']]) { await p.evaluate((r) => { location.hash = '/' + r; }, r); await h1(p, t); assert.equal(await desb(p), 0, `${r} desborda`); await p.waitForTimeout(150); await p.screenshot({ path: `capturas/panel/${n}-${(r || 'resumen').replace(/\W/g, '_')}.png`, fullPage: true }); }
    await p.getByRole('button', { name: 'Salir' }).click(); await p.getByRole('button', { name: 'Como cliente' }).click(); await h1(p, 'Cafetería de ejemplo'); assert.equal(await p.getByRole('navigation').count(), 0); assert.equal(await desb(p), 0); await p.screenshot({ path: `capturas/panel/${n}-cliente.png`, fullPage: true }); assert.deepEqual(p.fallos, []); })),
  prueba('conectado: cotizador → panel → cliente, con permisos reales', async () => {
    const w = await abrir(); await w.goto(N + '/cotizador/?plan=tienda&dominio=com'); await w.waitForTimeout(3200); for (let i = 0; i < 3; i++) await w.getByRole('button', { name: 'Continuar' }).click();
    await w.getByLabel('Tu nombre').fill('Ana Prueba'); await w.getByLabel('Nombre de tu negocio').fill('Bodega Ana'); await w.getByLabel('WhatsApp', { exact: true }).fill('987 654 321'); await w.locator('#c-acepta').check(); await w.getByRole('button', { name: 'Ver mi cotización' }).click(); await w.getByText('Ya la recibimos').waitFor(); assert.deepEqual(w.fallos, []);
    const a = await abrir(); await entrar(a, 'dueno@prueba.test', 'mala'); await a.getByText('no coinciden').waitFor(); await a.getByLabel('Contraseña').fill('clave-de-prueba'); await a.getByRole('button', { name: 'Entrar' }).click(); await h1(a, 'Resumen');
    await a.getByRole('link', { name: /Solicitudes/ }).first().click(); await a.getByRole('link', { name: 'Crear proyecto' }).click(); await h1(a, 'Nuevo proyecto'); await a.getByLabel('Correo (opcional)').fill('Ana@Prueba.test'); await a.getByRole('button', { name: 'Crear proyecto' }).click(); await h1(a, 'Bodega Ana');
    assert.deepEqual((await db.query('select monto::float m from cobros order by vence')).rows.map((x) => x.m), [223, 150, 150]); assert.equal((await db.query('select estado from solicitudes')).rows[0].estado, 'ganada');
    await a.getByRole('button', { name: 'Registrar pago' }).first().click(); await a.getByLabel('Medio de pago').selectOption('Plin'); await a.getByRole('button', { name: 'Guardar', exact: true }).first().click(); await a.getByText('Pago registrado').waitFor();
    await a.locator('.tocar label', { hasText: 'Desarrollo' }).click(); await a.getByText('Etapa: Desarrollo').waitFor(); await a.getByLabel('Qué avanzaste').fill('Ya subimos tus productos.'); await a.getByRole('button', { name: 'Publicar' }).click(); await a.getByText('Novedad publicada').waitFor();
    await a.getByLabel('Dirección de la página').fill('bodegaana.com'); await a.locator('form', { has: a.getByLabel('Dirección de la página') }).getByRole('button', { name: 'Guardar' }).click(); await a.getByText('Dirección guardada').waitFor();
    await a.getByRole('button', { name: 'Mantenimiento' }).click(); await a.getByRole('button', { name: 'Agregar' }).click(); await a.getByText('Cobro agregado').waitFor(); await a.reload(); await h1(a, 'Bodega Ana');
    const c = await abrir(cel); await entrar(c, 'ana@prueba.test'); await h1(c, 'Bodega Ana'); await c.getByText('Ya subimos tus productos.').waitFor(); await c.getByText('Falta S/ 315.00').waitFor(); assert.equal(await c.getByRole('button', { name: 'Registrar pago' }).count(), 0); assert.equal(await c.getByRole('link', { name: 'Ver mi página' }).getAttribute('href'), 'https://bodegaana.com');
    await c.evaluate(() => { location.hash = '/clientes'; }); await c.waitForTimeout(300); await h1(c, 'Bodega Ana');
    const o = await abrir(); await entrar(o, 'otra@prueba.test'); await o.getByText('todavía no está unida').waitFor(); assert.equal(await o.getByText('Bodega Ana').count(), 0); assert.deepEqual([...c.fallos, ...o.fallos], []); }),
  prueba('si la base falla, el cotizador lo dice y deja WhatsApp', async () => { const w = await abrir(); await w.route('http://127.0.0.1:54321/**', (r) => r.abort()); await w.goto(N + '/cotizador/'); await w.waitForTimeout(3200); for (let i = 0; i < 3; i++) await w.getByRole('button', { name: 'Continuar' }).click(); await w.getByLabel('Tu nombre').fill('Ana'); await w.getByLabel('Nombre de tu negocio').fill('Bodega'); await w.getByLabel('WhatsApp', { exact: true }).fill('987654321'); await w.locator('#c-acepta').check(); await w.getByRole('button', { name: 'Ver mi cotización' }).click(); await w.getByText('No pudimos guardarla').waitFor(); assert.ok(await w.getByRole('link', { name: 'Enviar por WhatsApp' }).isVisible()); }),
]);
await b.close(); srv.forEach((s) => s.kill()); console.log(mal ? `${mal} con problemas` : 'Todo bien'); process.exit(mal ? 1 : 0);
