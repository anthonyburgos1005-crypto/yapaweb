-- Base de datos de Yapaweb. Se pega completa en Supabase > SQL Editor > Run.
-- Regla general: el administrador ve todo, cada cliente solo lo suyo y el público no lee nada.

create table public.administradores (id uuid primary key references auth.users on delete cascade);

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 2 and 80),
  negocio text not null check (char_length(negocio) between 2 and 80),
  celular text not null check (celular ~ '^9[0-9]{8}$'),
  correo text check (correo is null or (correo = lower(correo) and correo ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  documento text check (documento is null or documento ~ '^([0-9]{8}|[0-9]{11})$'),
  creado timestamptz not null default now()
);
create unique index clientes_correo on public.clientes (correo);

create table public.solicitudes (
  id uuid primary key default gen_random_uuid(),
  codigo text not null unique check (codigo ~ '^YW-[0-9]{6}-[A-Z2-9]{4}$'),
  plan text not null check (plan in ('web','tienda','panel','sistema')),
  dominio text not null check (dominio in ('sin','com','pe')),
  productos int not null check (productos between 1 and 10000),
  extras text[] not null default '{}' check (cardinality(extras) <= 10 and char_length(array_to_string(extras, ',')) <= 400),
  nombre text not null check (char_length(nombre) between 2 and 80),
  negocio text not null check (char_length(negocio) between 2 and 80),
  celular text not null check (celular ~ '^9[0-9]{8}$'),
  rubro text not null default '' check (char_length(rubro) <= 60),
  detalle text not null default '' check (char_length(detalle) <= 500),
  estado text not null default 'nueva' check (estado in ('nueva','contactada','ganada','perdida')),
  creado timestamptz not null default now()
);

create table public.proyectos (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes on delete restrict,
  plan text not null check (plan in ('web','tienda','panel','sistema')),
  dominio text not null check (dominio in ('sin','com','pe')),
  productos int not null check (productos between 1 and 10000),
  total numeric(10,2) not null check (total > 0),
  etapa int not null default 2 check (etapa between 0 and 6),
  url text check (url is null or url ~ '^https?://'),
  inicio date not null,
  renueva date,
  creado timestamptz not null default now()
);
create index on public.proyectos (cliente_id);

create table public.cobros (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos on delete cascade,
  concepto text not null check (char_length(concepto) between 2 and 80),
  monto numeric(10,2) not null check (monto > 0),
  vence date,
  pagado date,
  medio text check (medio in ('Yape','Plin','Transferencia','Efectivo')),
  creado timestamptz not null default now(),
  check ((pagado is null) = (medio is null))
);
create index on public.cobros (proyecto_id);

create table public.novedades (
  id uuid primary key default gen_random_uuid(),
  proyecto_id uuid not null references public.proyectos on delete cascade,
  texto text not null check (char_length(texto) between 2 and 500),
  creado timestamptz not null default now()
);
create index on public.novedades (proyecto_id);

-- Quién es quién
create function public.es_admin() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.administradores where id = auth.uid()) $$;

create function public.mi_cliente() returns uuid language sql stable security definer set search_path = '' as
$$ select c.id from public.clientes c join auth.users u on lower(u.email) = c.correo
   where u.id = auth.uid() and u.email_confirmed_at is not null $$;

-- Freno contra envíos masivos desde el cotizador público
create function public.frenar_solicitudes() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.solicitudes where celular = new.celular and creado > now() - interval '1 day') >= 5
     or (select count(*) from public.solicitudes where creado > now() - interval '1 day') >= 200 then
    raise exception 'Demasiadas solicitudes por hoy';
  end if;
  return new;
end $$;
create trigger frenar before insert on public.solicitudes for each row execute function public.frenar_solicitudes();

-- Crea cliente (si es nuevo), proyecto y cobros en un solo paso: o se guarda todo o nada
create function public.crear_proyecto(p_cliente_id uuid, p_cliente jsonb, p_proyecto jsonb, p_cobros jsonb, p_solicitud uuid)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare v_cliente uuid := p_cliente_id; v_proyecto uuid;
begin
  if v_cliente is null then
    insert into public.clientes (nombre, negocio, celular, correo, documento)
    values (p_cliente->>'nombre', p_cliente->>'negocio', p_cliente->>'celular', p_cliente->>'correo', p_cliente->>'documento') returning id into v_cliente;
  end if;
  insert into public.proyectos (cliente_id, plan, dominio, productos, total, inicio, renueva)
  values (v_cliente, p_proyecto->>'plan', p_proyecto->>'dominio', (p_proyecto->>'productos')::int, (p_proyecto->>'total')::numeric, (p_proyecto->>'inicio')::date, (p_proyecto->>'renueva')::date) returning id into v_proyecto;
  insert into public.cobros (proyecto_id, concepto, monto, vence)
  select v_proyecto, x->>'concepto', (x->>'monto')::numeric, (x->>'vence')::date from jsonb_array_elements(p_cobros) x;
  if (select sum(monto) from public.cobros where proyecto_id = v_proyecto) is distinct from (p_proyecto->>'total')::numeric then
    raise exception 'Las cuotas no suman el total';
  end if;
  if p_solicitud is not null then update public.solicitudes set estado = 'ganada' where id = p_solicitud; end if;
  return v_proyecto;
end $$;

-- Permisos
revoke all on public.administradores, public.clientes, public.solicitudes, public.proyectos, public.cobros, public.novedades from anon, authenticated;
revoke execute on function public.es_admin(), public.mi_cliente(), public.frenar_solicitudes(), public.crear_proyecto(uuid, jsonb, jsonb, jsonb, uuid) from public, anon, authenticated;
grant execute on function public.es_admin(), public.mi_cliente(), public.crear_proyecto(uuid, jsonb, jsonb, jsonb, uuid) to authenticated;
grant select on public.administradores to authenticated;
grant select, insert, update, delete on public.clientes, public.solicitudes, public.proyectos, public.cobros, public.novedades to authenticated;
grant insert (codigo, plan, dominio, productos, extras, nombre, negocio, celular, rubro, detalle) on public.solicitudes to anon;

alter table public.administradores enable row level security;
alter table public.clientes enable row level security;
alter table public.solicitudes enable row level security;
alter table public.proyectos enable row level security;
alter table public.cobros enable row level security;
alter table public.novedades enable row level security;

create policy "ver si soy admin" on public.administradores for select to authenticated using (id = (select auth.uid()));
create policy "admin" on public.clientes for all to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "admin" on public.solicitudes for all to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "admin" on public.proyectos for all to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "admin" on public.cobros for all to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "admin" on public.novedades for all to authenticated using ((select public.es_admin())) with check ((select public.es_admin()));
create policy "cotizador publico" on public.solicitudes for insert to anon with check (true);
create policy "lo mio" on public.clientes for select to authenticated using (id = (select public.mi_cliente()));
create policy "lo mio" on public.proyectos for select to authenticated using (cliente_id = (select public.mi_cliente()));
create policy "lo mio" on public.cobros for select to authenticated using (proyecto_id in (select id from public.proyectos where cliente_id = (select public.mi_cliente())));
create policy "lo mio" on public.novedades for select to authenticated using (proyecto_id in (select id from public.proyectos where cliente_id = (select public.mi_cliente())));
