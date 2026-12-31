// Prueba los permisos de la base en un Postgres de verdad (PGlite), sin conectarse a internet.
import test, { before } from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import { PGlite } from '@electric-sql/pglite';
const db = new PGlite(), A='00000000-0000-0000-0000-00000000000a', C1='00000000-0000-0000-0000-0000000000c1', C2='00000000-0000-0000-0000-0000000000c2', SC='00000000-0000-0000-0000-0000000000c3';
const como = async (rol, uid, sql, p=[]) => db.transaction(async t => { await t.query(`select set_config('app.uid',$1,true)`,[uid??'']); await t.exec(`set local role ${rol}`); return (await t.query(sql,p)).rows; });
const crear = (uid, correo, cobros=[100,100,100]) => como('authenticated', uid, 'select public.crear_proyecto(null,$1,$2,$3,null) id', [JSON.stringify({nombre:'Persona Prueba',negocio:'Negocio Prueba',celular:'987654321',correo}), JSON.stringify({plan:'web',dominio:'sin',productos:50,total:300,inicio:'2027-01-05'}), JSON.stringify(cobros.map((monto,i)=>({concepto:`Cuota ${i+1}`,monto,vence:`2027-0${i+1}-05`})))]);
const sol = (c, cel='912345678') => como('anon', null, `insert into public.solicitudes (codigo,plan,dominio,productos,nombre,negocio,celular) values ($1,'web','com',50,'Ana','Tienda',$2)`, [c, cel]);
before(async () => {
  await db.exec(`create role anon nologin; create role authenticated nologin; create schema auth; grant usage on schema auth, public to anon, authenticated;
   create table auth.users (id uuid primary key, email text, email_confirmed_at timestamptz);
   create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('app.uid',true),'')::uuid $$;
   alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant execute on functions to anon, authenticated;`);
  await db.exec(fs.readFileSync('supabase/migrations/0001_inicio.sql','utf8'));
  await db.query(`insert into auth.users values ($1,'dueno@prueba.test',now()),($2,'uno@prueba.test',now()),($3,'dos@prueba.test',now()),($4,'sin@prueba.test',null)`,[A,C1,C2,SC]);
  await db.query('insert into public.administradores values ($1)',[A]);
  await crear(A,'uno@prueba.test'); await crear(A,'dos@prueba.test'); await crear(A,'sin@prueba.test');
});
const tablas=['clientes','proyectos','cobros','novedades','solicitudes'];
test('el público no puede leer ninguna tabla', async () => { for (const t of [...tablas,'administradores']) await assert.rejects(como('anon',null,`select * from public.${t}`),/permission denied/); });
test('el público puede enviar una solicitud, pero no elegir su estado', async () => { await sol('YW-270101-ABCD'); await assert.rejects(como('anon',null,`insert into public.solicitudes (codigo,plan,dominio,productos,nombre,negocio,celular,estado) values ('YW-270101-ABCE','web','com',50,'Ana','Tienda','912345678','ganada')`),/permission denied/); });
test('datos mal escritos se rechazan', async () => { await assert.rejects(sol('YW-270101-ABCF','123'),/check constraint/); await assert.rejects(sol('malo'),/check constraint/); });
test('se frena el envío masivo del mismo celular', async () => { for (let i=2;i<7;i++) await sol(`YW-270102-AAA${i}`,'955555555'); await assert.rejects(sol('YW-270102-AAA9','955555555'),/Demasiadas/); });
test('cada cliente ve solo lo suyo', async () => { for (const [u,m] of [[C1,'uno'],[C2,'dos']]) { const c=await como('authenticated',u,'select correo from public.clientes'); assert.deepEqual(c,[{correo:`${m}@prueba.test`}]); assert.equal((await como('authenticated',u,'select * from public.proyectos')).length,1); assert.equal((await como('authenticated',u,'select * from public.cobros')).length,3); assert.equal((await como('authenticated',u,'select * from public.solicitudes')).length,0); } });
test('un correo sin confirmar no ve nada', async () => { for (const t of tablas) assert.equal((await como('authenticated',SC,`select * from public.${t}`)).length,0,t); });
test('un cliente no puede cambiar, crear ni borrar', async () => {
  for (const q of [`update public.cobros set pagado='2027-01-05',medio='Yape' returning id`,`update public.proyectos set total=1 returning id`,`delete from public.cobros returning id`,`delete from public.proyectos returning id`,`update public.clientes set correo='dos@prueba.test' returning id`]) assert.equal((await como('authenticated',C1,q)).length,0,q);
  await assert.rejects(crear(C1,'x@prueba.test'),/row-level security/); await assert.rejects(como('authenticated',C1,'insert into public.administradores values ($1)',[C1]),/permission denied/); });
test('el administrador ve y cambia todo', async () => { assert.equal((await como('authenticated',A,'select * from public.proyectos')).length,3); assert.equal((await como('authenticated',A,`update public.solicitudes set estado='contactada' where codigo='YW-270101-ABCD' returning id`)).length,1); });
test('si las cuotas no suman el total, no se guarda nada', async () => { const n=async()=>(await db.query('select count(*)::int n from public.clientes')).rows[0].n, a=await n(); await assert.rejects(crear(A,'mal@prueba.test',[100,100]),/no suman/); assert.equal(await n(),a); });
