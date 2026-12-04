-- Evaluación verificable (v7): examen final en el servidor, entrega y revisión de proyectos entre estudiantes y certificados.
-- Principio: lo que certifica se decide en el servidor. El navegador nunca recibe las respuestas del banco de examen.
-- Aplicada en el proyecto elevate-academy (pxbjdqhzsudacoequqbl) con las migraciones «evaluacion_verificable» y
-- «examen_ruta_pocos_temas» (empezar_examen con el examen del curso entero cuando la ruta toca muy pocos temas).
-- El banco de preguntas NO está en este repositorio (es público): se carga aparte con un script privado.

-- ---------------------------------------------------------------- configuración (esquema privado, no expuesto por la API)
-- Cursos de cada ruta: temas que entran en el examen (null = todos) y si la ruta pide el proyecto del curso.
create table privado.rutas_cursos (
  ruta text not null check (ruta ~ '^[a-z]{2,20}$'),
  curso text not null check (curso ~ '^m[1-8]$'),
  variante text not null check (variante in ('tecnica','negocio')),
  temas text[],
  proyecto boolean not null default true,
  primary key (ruta, curso)
);
-- Número de criterios de la rúbrica de cada curso y variante (las rúbricas están en los apuntes, que son públicos).
create table privado.rubricas (
  curso text not null check (curso ~ '^m[1-8]$'),
  variante text not null check (variante in ('tecnica','negocio')),
  n int not null check (n between 1 and 12),
  primary key (curso, variante)
);
alter table privado.rutas_cursos enable row level security;
alter table privado.rubricas enable row level security;
revoke all on privado.rutas_cursos, privado.rubricas from public, anon, authenticated;

-- ---------------------------------------------------------------- banco de examen (privado: RLS sin políticas)
create table public.banco_examen (
  id text primary key check (id ~ '^m[1-8]-[0-9a-f]{12}$'),
  curso text not null check (curso ~ '^m[1-8]$'),
  q text not null check (char_length(q) between 5 and 6000),
  o jsonb not null check (jsonb_typeof(o) = 'array' and jsonb_array_length(o) between 2 and 6 and pg_column_size(o) < 8000),
  a int not null,
  e text not null default '' check (char_length(e) <= 6000),
  t int not null check (t between 0 and 99),
  tema text not null default '' check (char_length(tema) <= 60),
  num boolean not null default false,
  codigo boolean not null default false,
  negocio boolean not null default false,
  activo boolean not null default true,
  check (a >= 0 and a < jsonb_array_length(o))
);
create index banco_examen_curso on public.banco_examen (curso) where activo;
alter table public.banco_examen enable row level security;
revoke all on public.banco_examen from public, anon, authenticated;

-- ---------------------------------------------------------------- intentos del examen final (cada persona ve los suyos)
create table public.intentos_examen (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  curso text not null check (curso ~ '^m[1-8]$'),
  variante text not null check (variante in ('tecnica','negocio')),
  ruta text not null check (ruta ~ '^[a-z]{2,20}$'),
  modo text not null default 'examen' check (modo in ('examen','domino')),
  preguntas text[] not null check (cardinality(preguntas) between 1 and 10),
  respuestas int[] check (respuestas is null or cardinality(respuestas) <= 10),
  inicio timestamptz not null default now(),
  limite timestamptz not null,
  enviado timestamptz,
  aciertos int check (aciertos between 0 and 10),
  total int not null check (total between 1 and 10),
  aprobado boolean,
  repasar text[] check (repasar is null or cardinality(repasar) <= 10)
);
create index intentos_examen_user on public.intentos_examen (user_id, curso, inicio desc);
alter table public.intentos_examen enable row level security;
create policy "intentos: leer los míos" on public.intentos_examen for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.intentos_examen from public, anon, authenticated;
grant select on public.intentos_examen to authenticated;

-- ---------------------------------------------------------------- entregas del proyecto (cada persona ve las suyas)
create table public.entregas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  curso text not null check (curso ~ '^m[1-8]$'),
  variante text not null check (variante in ('tecnica','negocio')),
  version int not null default 1 check (version between 1 and 50),
  url_repo text not null check (char_length(url_repo) <= 300 and url_repo ~ '^https://[^[:space:]]{3,}$'),
  url_demo text check (url_demo is null or (char_length(url_demo) <= 300 and url_demo ~ '^https://[^[:space:]]{3,}$')),
  memoria text not null default '' check (char_length(memoria) <= 4000),
  creado timestamptz not null default now(),
  estado text not null default 'pendiente' check (estado in ('pendiente','aprobada','a_mejorar','sustituida')),
  resuelto timestamptz
);
create unique index entregas_una_activa on public.entregas (user_id, curso) where estado <> 'sustituida';
create index entregas_pendientes on public.entregas (curso, creado) where estado = 'pendiente';
alter table public.entregas enable row level security;
create policy "entregas: leer las mías" on public.entregas for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.entregas from public, anon, authenticated;
grant select on public.entregas to authenticated;

-- ---------------------------------------------------------------- revisiones y asignaciones (solo por RPC: anónimas)
create table public.revisiones (
  id uuid primary key default gen_random_uuid(),
  entrega_id uuid not null references public.entregas(id) on delete cascade,
  revisor uuid references auth.users(id) on delete set null,
  niveles jsonb not null check (jsonb_typeof(niveles) = 'array' and jsonb_array_length(niveles) between 1 and 12),
  comentario text not null check (char_length(comentario) between 80 and 3000),
  admin boolean not null default false,
  creado timestamptz not null default now(),
  unique (entrega_id, revisor)
);
create index revisiones_revisor on public.revisiones (revisor);
alter table public.revisiones enable row level security;
revoke all on public.revisiones from public, anon, authenticated;

create table public.asignaciones (
  entrega_id uuid not null references public.entregas(id) on delete cascade,
  revisor uuid not null references auth.users(id) on delete cascade,
  creado timestamptz not null default now(),
  primary key (entrega_id, revisor)
);
create index asignaciones_revisor on public.asignaciones (revisor, creado desc);
alter table public.asignaciones enable row level security;
revoke all on public.asignaciones from public, anon, authenticated;

-- ---------------------------------------------------------------- certificados (cada persona ve los suyos; verificación pública por código)
create table public.certificados (
  codigo text primary key check (codigo ~ '^EA-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  objetivo text not null check (objetivo ~ '^(m[1-8]|[a-z]{2,20})$'),
  tipo text not null check (tipo in ('curso','ruta')),
  variante text not null check (variante in ('tecnica','negocio')),
  nombre text not null check (char_length(nombre) between 1 and 80),
  emitido timestamptz not null default now(),
  detalle jsonb not null check (pg_column_size(detalle) < 16384),
  revocado timestamptz
);
create index certificados_user on public.certificados (user_id, objetivo);
alter table public.certificados enable row level security;
create policy "certificados: leer los míos" on public.certificados for select to authenticated using ((select auth.uid()) = user_id);
revoke all on public.certificados from public, anon, authenticated;
grant select on public.certificados to authenticated;

-- ================================================================ funciones internas (privado)
-- Error con código propio para que la interfaz lo traduzca (mensaje = clave; detalle = dato, p. ej. la hora de espera).
create or replace function privado.fallo(clave text, dato text default null) returns void
language plpgsql set search_path = '' as
$$ begin raise exception using errcode = 'P0001', message = clave, detail = coalesce(dato, ''); end $$;

create or replace function privado.uid() returns uuid
language plpgsql stable set search_path = '' as
$$ declare u uuid := (select auth.uid()); begin
  if u is null then perform privado.fallo('sin_sesion'); end if;
  return u;
end $$;

-- cierra los intentos caducados sin enviar (cuentan como suspensos, con la hora límite como envío)
create or replace function privado.cerrar_caducados(u uuid) returns void
language sql set search_path = '' as
$$ update public.intentos_examen set enviado = limite, aciertos = 0, aprobado = false, respuestas = '{}'
   where user_id = u and enviado is null and limite + interval '2 minutes' < now() $$;

-- ¿aprobó la persona el examen de ese curso en el servidor?
create or replace function privado.aprobo(u uuid, c text) returns boolean
language sql stable set search_path = '' as
$$ select exists (select 1 from public.intentos_examen where user_id = u and curso = c and aprobado) $$;

-- estado de una entrega a partir de sus revisiones: «a_mejorar» si alguna deja un criterio en 0;
-- «aprobada» con la revisión de un admin o con 2 revisiones con todos los criterios ≥ 1; si no, «pendiente»
create or replace function privado.recalcular_entrega(p uuid) returns text
language plpgsql set search_path = '' as
$$ declare est text; cero boolean; adm boolean; n int; begin
  select exists (select 1 from public.revisiones r, jsonb_array_elements(r.niveles) x where r.entrega_id = p and x::int = 0),
         exists (select 1 from public.revisiones r where r.entrega_id = p and r.admin),
         (select count(*) from public.revisiones r where r.entrega_id = p)
    into cero, adm, n;
  est := case when cero then 'a_mejorar' when adm or n >= 2 then 'aprobada' else 'pendiente' end;
  update public.entregas set estado = est, resuelto = case when est = 'pendiente' then null else now() end
   where id = p and estado <> 'sustituida' and estado <> est;
  return est;
end $$;

-- detalle verificable de un curso para una persona: examen aprobado y proyecto aprobado (o null si falta algo).
-- variante pedida: 'tecnica' exige ambos técnicos; 'negocio' admite cualquiera. rutas: rutas válidas del examen (null = cualquiera)
create or replace function privado.detalle_curso(u uuid, c text, v text, rutas text[] default null, pide_proyecto boolean default true) returns jsonb
language plpgsql stable set search_path = '' as
$$ declare ex record; en record; nr int; adm boolean; begin
  select * into ex from public.intentos_examen i
   where i.user_id = u and i.curso = c and i.aprobado and (v = 'negocio' or i.variante = 'tecnica') and (rutas is null or i.ruta = any(rutas))
   order by (i.variante = 'tecnica') desc, i.aciertos desc, i.enviado desc limit 1;
  if not found then return null; end if;
  if pide_proyecto then
    select * into en from public.entregas e
     where e.user_id = u and e.curso = c and e.estado = 'aprobada' and (v = 'negocio' or e.variante = 'tecnica')
     order by e.resuelto desc limit 1;
    if not found then return null; end if;
    select count(*), coalesce(bool_or(r.admin), false) into nr, adm from public.revisiones r where r.entrega_id = en.id;
  end if;
  return jsonb_build_object('curso', c,
    'examen', jsonb_build_object('aciertos', ex.aciertos, 'total', ex.total, 'fecha', to_char(ex.enviado at time zone 'Europe/Madrid', 'YYYY-MM-DD'), 'ruta', ex.ruta, 'variante', ex.variante),
    'proyecto', case when pide_proyecto then jsonb_build_object('revisiones', nr, 'admin', adm, 'fecha', to_char(en.resuelto at time zone 'Europe/Madrid', 'YYYY-MM-DD'), 'variante', en.variante) else null end);
end $$;

revoke all on all functions in schema privado from public, anon;
grant execute on function privado.soy_admin() to authenticated;

-- ================================================================ RPC
-- empezar_examen: 10 preguntas al azar del curso (de los temas de la ruta; en la variante de negocio, solo las de negocio),
-- cubriendo temas distintos y evitando las ya vistas mientras queden. Devuelve el intento abierto si lo hay.
create or replace function public.empezar_examen(p_curso text, p_variante text default 'tecnica', p_ruta text default 'completo', p_modo text default 'examen')
returns jsonb language plpgsql security definer set search_path = '' as
$$ declare u uuid := privado.uid(); it public.intentos_examen; rc record; ult record; vistos text[]; ids text[]; temas text[]; nin int; begin
  if p_curso !~ '^m[1-8]$' then perform privado.fallo('curso'); end if;
  if p_variante not in ('tecnica','negocio') or p_modo not in ('examen','domino') or p_ruta !~ '^[a-z]{2,20}$' then perform privado.fallo('parametros'); end if;
  perform privado.cerrar_caducados(u);
  select * into it from public.intentos_examen where user_id = u and curso = p_curso and enviado is null order by inicio desc limit 1;
  if not found then
    select * into ult from public.intentos_examen where user_id = u and curso = p_curso and enviado is not null order by enviado desc limit 1;
    if found and not ult.aprobado and ult.enviado > now() - interval '24 hours' then
      perform privado.fallo('espera', to_char((ult.enviado + interval '24 hours') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'));
    end if;
    if (select count(*) from public.intentos_examen where user_id = u and inicio > now() - interval '1 day') >= 12 then perform privado.fallo('limite'); end if;
    select * into rc from privado.rutas_cursos where ruta = p_ruta and curso = p_curso;
    if found then temas := rc.temas; if rc.variante <> p_variante then perform privado.fallo('variante'); end if; end if;
    -- si la ruta toca muy pocos temas del curso (menos de 8 preguntas), el examen es del curso entero (en su variante)
    if temas is not null then
      select count(*) into nin from public.banco_examen b where b.curso = p_curso and b.activo and (p_variante = 'tecnica' or b.negocio) and b.tema = any(temas);
      if nin < 8 then temas := null; end if;
    end if;
    select coalesce(array_agg(x), '{}') into vistos from (select unnest(preguntas) x from public.intentos_examen where user_id = u and curso = p_curso) s;
    select array_agg(id) into ids from (
      select id from (
        select b.id, b.id = any(vistos) as visto, row_number() over (partition by b.t order by b.id = any(vistos), random()) as rn
          from public.banco_examen b
         where b.curso = p_curso and b.activo and (p_variante = 'tecnica' or b.negocio)
           and (temas is null or b.tema = any(temas))) c
      order by visto, rn, random() limit 10) s;
    if coalesce(cardinality(ids), 0) < 5 then perform privado.fallo('sin_preguntas'); end if;
    insert into public.intentos_examen (user_id, curso, variante, ruta, modo, preguntas, limite, total)
    values (u, p_curso, p_variante, p_ruta, p_modo, ids, now() + interval '60 minutes', cardinality(ids)) returning * into it;
  end if;
  return jsonb_build_object('intento', it.id, 'curso', it.curso, 'variante', it.variante, 'modo', it.modo, 'inicio', it.inicio, 'limite', it.limite,
    'necesarias', ceil((case when it.modo = 'domino' then .9 else .8 end) * it.total)::int,
    'preguntas', (select jsonb_agg(jsonb_build_object('id', b.id, 'q', b.q, 'o', b.o, 'tema', b.tema, 'codigo', b.codigo, 'num', b.num) order by p.k)
                    from unnest(it.preguntas) with ordinality p(id, k) join public.banco_examen b on b.id = p.id));
end $$;

-- enviar_examen: corrige en el servidor. Devuelve aciertos, total, aprobado y los temas a repasar (nunca las respuestas).
create or replace function public.enviar_examen(p_intento uuid, p_respuestas int[])
returns jsonb language plpgsql security definer set search_path = '' as
$$ declare u uuid := privado.uid(); it public.intentos_examen; ok int; rep text[]; ap boolean; begin
  select * into it from public.intentos_examen where id = p_intento and user_id = u for update;
  if not found then perform privado.fallo('no_existe'); end if;
  if it.enviado is not null then perform privado.fallo('ya_enviado'); end if;
  if now() > it.limite + interval '2 minutes' then perform privado.cerrar_caducados(u); perform privado.fallo('plazo'); end if;
  if p_respuestas is null or cardinality(p_respuestas) <> it.total then perform privado.fallo('respuestas'); end if;
  select count(*) filter (where b.a = r.x), coalesce(array_agg(distinct b.tema) filter (where b.a is distinct from r.x and b.tema <> ''), '{}')
    into ok, rep
    from unnest(it.preguntas, p_respuestas) with ordinality r(id, x, k) join public.banco_examen b on b.id = r.id;
  ap := ok >= ceil((case when it.modo = 'domino' then .9 else .8 end) * it.total);
  update public.intentos_examen set respuestas = p_respuestas, enviado = now(), aciertos = ok, aprobado = ap, repasar = rep where id = it.id;
  return jsonb_build_object('aciertos', ok, 'total', it.total, 'aprobado', ap, 'modo', it.modo, 'repasar', to_jsonb(rep),
    'repetir_desde', case when ap then null else to_char((now() + interval '24 hours') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') end);
end $$;

-- enviar_entrega: una entrega activa por curso; reenviar crea una versión nueva y sustituye la anterior
create or replace function public.enviar_entrega(p_curso text, p_variante text, p_url_repo text, p_url_demo text default null, p_memoria text default '')
returns jsonb language plpgsql security definer set search_path = '' as
$$ declare u uuid := privado.uid(); act public.entregas; nueva public.entregas; demo text := nullif(btrim(coalesce(p_url_demo, '')), ''); begin
  if p_curso !~ '^m[1-8]$' or p_variante not in ('tecnica','negocio') then perform privado.fallo('parametros'); end if;
  if p_url_repo is null or btrim(p_url_repo) !~ '^https://[^[:space:]]{3,}$' or char_length(p_url_repo) > 300 then perform privado.fallo('url'); end if;
  if demo is not null and (demo !~ '^https://[^[:space:]]{3,}$' or char_length(demo) > 300) then perform privado.fallo('url'); end if;
  if char_length(coalesce(p_memoria, '')) > 4000 then perform privado.fallo('memoria'); end if;
  select * into act from public.entregas where user_id = u and curso = p_curso and estado <> 'sustituida' for update;
  if found and act.estado = 'aprobada' and act.variante = p_variante then perform privado.fallo('ya_aprobada'); end if;
  if (select count(*) from public.entregas where user_id = u and curso = p_curso) >= 50 then perform privado.fallo('limite'); end if;
  if found then update public.entregas set estado = 'sustituida' where id = act.id; end if;
  insert into public.entregas (user_id, curso, variante, version, url_repo, url_demo, memoria)
  values (u, p_curso, p_variante, coalesce(act.version, 0) + 1, btrim(p_url_repo), demo, coalesce(p_memoria, '')) returning * into nueva;
  return jsonb_build_object('id', nueva.id, 'version', nueva.version, 'estado', nueva.estado, 'creado', nueva.creado);
end $$;

-- mi_entrega: la entrega activa de un curso con sus revisiones (anónimas: sin quién las hizo)
create or replace function public.mi_entrega(p_curso text)
returns jsonb language plpgsql stable security definer set search_path = '' as
$$ declare u uuid := privado.uid(); en public.entregas; begin
  select * into en from public.entregas where user_id = u and curso = p_curso and estado <> 'sustituida';
  if not found then return null; end if;
  return jsonb_build_object('id', en.id, 'curso', en.curso, 'variante', en.variante, 'version', en.version, 'url_repo', en.url_repo, 'url_demo', en.url_demo,
    'memoria', en.memoria, 'creado', en.creado, 'estado', en.estado, 'resuelto', en.resuelto,
    'revisiones', coalesce((select jsonb_agg(jsonb_build_object('niveles', r.niveles, 'comentario', r.comentario, 'admin', r.admin, 'fecha', r.creado) order by r.creado)
                             from public.revisiones r where r.entrega_id = en.id), '[]'::jsonb));
end $$;

-- pedir_entrega_para_revisar: una entrega ajena y anónima, pendiente, que no hayas revisado, con menos revisiones primero.
-- Solo quien aprobó el examen del curso en el servidor (o un admin, que además puede pedir una concreta)
create or replace function public.pedir_entrega_para_revisar(p_curso text, p_entrega uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as
$$ declare u uuid := privado.uid(); adm boolean := privado.soy_admin(); en public.entregas; begin
  if p_curso !~ '^m[1-8]$' then perform privado.fallo('curso'); end if;
  if not adm and not privado.aprobo(u, p_curso) then perform privado.fallo('sin_examen'); end if;
  if p_entrega is not null then
    if not adm then perform privado.fallo('no_admin'); end if;
    select * into en from public.entregas e where e.id = p_entrega and e.curso = p_curso and e.estado = 'pendiente' and e.user_id <> u
      and not exists (select 1 from public.revisiones r where r.entrega_id = e.id and r.revisor = u);
  else
    -- la asignación abierta (sin revisar y con la entrega aún pendiente) se mantiene
    select e.* into en from public.asignaciones a join public.entregas e on e.id = a.entrega_id
     where a.revisor = u and e.curso = p_curso and e.estado = 'pendiente' and a.creado > now() - interval '7 days'
       and not exists (select 1 from public.revisiones r where r.entrega_id = e.id and r.revisor = u)
     order by a.creado desc limit 1;
    if not found then
      select e.* into en from public.entregas e
       where e.curso = p_curso and e.estado = 'pendiente' and e.user_id <> u
         and not exists (select 1 from public.revisiones r where r.entrega_id = e.id and r.revisor = u)
         and not exists (select 1 from public.asignaciones a where a.entrega_id = e.id and a.revisor = u)
       order by (select count(*) from public.revisiones r where r.entrega_id = e.id)
              + (select count(*) from public.asignaciones a where a.entrega_id = e.id and a.creado > now() - interval '2 days'
                   and not exists (select 1 from public.revisiones r where r.entrega_id = e.id and r.revisor = a.revisor)), e.creado
       limit 1;
    end if;
  end if;
  if not found or en.id is null then return null; end if;
  insert into public.asignaciones (entrega_id, revisor) values (en.id, u) on conflict do nothing;
  return jsonb_build_object('id', en.id, 'curso', en.curso, 'variante', en.variante, 'version', en.version, 'url_repo', en.url_repo,
    'url_demo', en.url_demo, 'memoria', en.memoria, 'creado', en.creado,
    'criterios', (select n from privado.rubricas where curso = en.curso and variante = en.variante),
    'revisiones', (select count(*) from public.revisiones r where r.entrega_id = en.id));
end $$;

-- enviar_revision: un nivel por criterio (0 «aún no», 1 «cumple», 2 «destaca») y un comentario de al menos 80 caracteres
create or replace function public.enviar_revision(p_entrega uuid, p_niveles jsonb, p_comentario text)
returns jsonb language plpgsql security definer set search_path = '' as
$$ declare u uuid := privado.uid(); adm boolean := privado.soy_admin(); en public.entregas; n int; est text; begin
  select * into en from public.entregas where id = p_entrega for update;
  if not found then perform privado.fallo('no_existe'); end if;
  if en.user_id = u then perform privado.fallo('propia'); end if;
  if en.estado <> 'pendiente' then perform privado.fallo('cerrada'); end if;
  if not adm then
    if not privado.aprobo(u, en.curso) then perform privado.fallo('sin_examen'); end if;
    if not exists (select 1 from public.asignaciones where entrega_id = en.id and revisor = u) then perform privado.fallo('no_asignada'); end if;
  end if;
  if exists (select 1 from public.revisiones where entrega_id = en.id and revisor = u) then perform privado.fallo('ya_revisada'); end if;
  n := (select r.n from privado.rubricas r where r.curso = en.curso and r.variante = en.variante);
  if p_niveles is null or jsonb_typeof(p_niveles) <> 'array' or jsonb_array_length(p_niveles) <> coalesce(n, jsonb_array_length(p_niveles))
     or jsonb_array_length(p_niveles) not between 1 and 12
     or exists (select 1 from jsonb_array_elements(p_niveles) x where jsonb_typeof(x) <> 'number' or x::text not in ('0','1','2')) then
    perform privado.fallo('niveles');
  end if;
  if p_comentario is null or char_length(btrim(p_comentario)) < 80 or char_length(p_comentario) > 3000 then perform privado.fallo('comentario'); end if;
  insert into public.revisiones (entrega_id, revisor, niveles, comentario, admin) values (en.id, u, p_niveles, btrim(p_comentario), adm);
  est := privado.recalcular_entrega(en.id);
  return jsonb_build_object('estado_entrega', est);
end $$;

-- emitir_certificado: de un curso (examen y proyecto aprobados en el servidor) o de una ruta (todos sus cursos).
-- objetivo: 'm1'..'m8' o el id de una ruta ('completo' = programa completo). Si ya hay uno vigente, lo devuelve.
create or replace function public.emitir_certificado(p_objetivo text, p_variante text default null)
returns jsonb language plpgsql security definer set search_path = '' as
$$ declare u uuid := privado.uid(); nom text; v text; det jsonb; cert public.certificados; rc record; d jsonb; cursos jsonb := '[]'; tipo text; cod text; begin
  if p_variante is not null and p_variante not in ('tecnica','negocio') then perform privado.fallo('parametros'); end if;
  select btrim(nombre) into nom from public.perfiles where user_id = u;
  if coalesce(nom, '') = '' then perform privado.fallo('sin_nombre'); end if;
  if p_objetivo ~ '^m[1-8]$' then
    tipo := 'curso';
    if p_variante is null then
      det := privado.detalle_curso(u, p_objetivo, 'tecnica'); v := 'tecnica';
      if det is null then det := privado.detalle_curso(u, p_objetivo, 'negocio'); v := 'negocio'; end if;
    else det := privado.detalle_curso(u, p_objetivo, p_variante); v := p_variante; end if;
    if det is null then perform privado.fallo('no_cumple'); end if;
  elsif exists (select 1 from privado.rutas_cursos where ruta = p_objetivo) then
    tipo := 'ruta';
    for rc in select * from privado.rutas_cursos where ruta = p_objetivo order by curso loop
      v := rc.variante;
      d := privado.detalle_curso(u, rc.curso, rc.variante, array[p_objetivo, 'completo'], rc.proyecto);
      if d is null then perform privado.fallo('no_cumple', rc.curso); end if;
      cursos := cursos || d;
    end loop;
    det := jsonb_build_object('cursos', cursos);
  else perform privado.fallo('objetivo'); end if;
  select * into cert from public.certificados where user_id = u and objetivo = p_objetivo and variante = v and revocado is null limit 1;
  if found then return to_jsonb(cert) - 'user_id'; end if;
  if (select count(*) from public.certificados where user_id = u and emitido > now() - interval '1 day') >= 20 then perform privado.fallo('limite'); end if;
  cod := upper(replace(gen_random_uuid()::text, '-', ''));
  cod := 'EA-' || substr(cod, 1, 4) || '-' || substr(cod, 5, 4) || '-' || substr(cod, 9, 4) || '-' || substr(cod, 17, 4);
  insert into public.certificados (codigo, user_id, objetivo, tipo, variante, nombre, detalle) values (cod, u, p_objetivo, tipo, v, nom, det) returning * into cert;
  return to_jsonb(cert) - 'user_id';
end $$;

-- revocar_certificado: solo quien lo tiene; deja de verificarse
create or replace function public.revocar_certificado(p_codigo text)
returns boolean language plpgsql security definer set search_path = '' as
$$ declare u uuid := privado.uid(); begin
  update public.certificados set revocado = now() where codigo = p_codigo and user_id = u and revocado is null;
  return found;
end $$;

-- verificar_certificado: pública (también sin sesión). Nombre, objetivo, variante, fecha y qué se comprobó; nada más.
create or replace function public.verificar_certificado(p_codigo text)
returns jsonb language sql stable security definer set search_path = '' as
$$ select jsonb_build_object('codigo', c.codigo, 'nombre', c.nombre, 'objetivo', c.objetivo, 'tipo', c.tipo, 'variante', c.variante,
     'emitido', to_char(c.emitido at time zone 'Europe/Madrid', 'YYYY-MM-DD'), 'detalle', c.detalle)
   from public.certificados c where c.codigo = upper(btrim(p_codigo)) and c.revocado is null and char_length(p_codigo) <= 40 $$;

-- estado_evaluacion: resumen para la interfaz (lo tuyo, sin datos de otras personas)
create or replace function public.estado_evaluacion()
returns jsonb language plpgsql security definer set search_path = '' as
$$ declare u uuid := privado.uid(); begin
  perform privado.cerrar_caducados(u);
  return jsonb_build_object(
    'admin', privado.soy_admin(),
    'examenes', coalesce((select jsonb_object_agg(curso, x) from (
        select i.curso, jsonb_build_object(
          'aprobado', bool_or(i.aprobado),
          'mejor', max(i.aciertos) filter (where i.aprobado),
          'total', max(i.total),
          'fecha', max(i.enviado) filter (where i.aprobado),
          'variantes', coalesce(jsonb_agg(distinct i.variante) filter (where i.aprobado), '[]'),
          'abierto', (select o.id from public.intentos_examen o where o.user_id = u and o.curso = i.curso and o.enviado is null limit 1),
          'espera', (select case when not l.aprobado and l.enviado > now() - interval '24 hours' then l.enviado + interval '24 hours' end
                       from public.intentos_examen l where l.user_id = u and l.curso = i.curso and l.enviado is not null order by l.enviado desc limit 1),
          'ultimo', (select jsonb_build_object('aciertos', l.aciertos, 'total', l.total, 'aprobado', l.aprobado, 'fecha', l.enviado, 'repasar', to_jsonb(l.repasar), 'modo', l.modo)
                       from public.intentos_examen l where l.user_id = u and l.curso = i.curso and l.enviado is not null order by l.enviado desc limit 1)) x
        from public.intentos_examen i where i.user_id = u group by i.curso) s), '{}'),
    'entregas', coalesce((select jsonb_object_agg(e.curso, jsonb_build_object('id', e.id, 'estado', e.estado, 'variante', e.variante, 'version', e.version,
        'revisiones', (select count(*) from public.revisiones r where r.entrega_id = e.id)))
        from public.entregas e where e.user_id = u and e.estado <> 'sustituida'), '{}'),
    'revisadas', coalesce((select jsonb_object_agg(curso, n) from (select e.curso, count(*) n from public.revisiones r join public.entregas e on e.id = r.entrega_id where r.revisor = u group by e.curso) s), '{}'),
    'certificados', coalesce((select jsonb_agg(to_jsonb(c) - 'user_id' order by c.emitido) from public.certificados c where c.user_id = u and c.revocado is null), '[]'));
end $$;

-- admin_resumen: entregas pendientes sin revisores suficientes (anónimas) y cifras básicas. Solo admins.
create or replace function public.admin_resumen()
returns jsonb language plpgsql stable security definer set search_path = '' as
$$ begin
  perform privado.uid();
  if not privado.soy_admin() then perform privado.fallo('no_admin'); end if;
  return jsonb_build_object(
    'pendientes', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'curso', e.curso, 'variante', e.variante, 'version', e.version, 'creado', e.creado,
        'revisiones', (select count(*) from public.revisiones r where r.entrega_id = e.id)) order by e.creado)
        from public.entregas e where e.estado = 'pendiente'), '[]'),
    'cifras', jsonb_build_object(
      'personas', (select count(*) from public.perfiles),
      'intentos', (select count(*) from public.intentos_examen where enviado is not null),
      'aprobados', (select count(*) from public.intentos_examen where aprobado),
      'entregas', (select count(*) from public.entregas where estado <> 'sustituida'),
      'pendientes', (select count(*) from public.entregas where estado = 'pendiente'),
      'aprobadas', (select count(*) from public.entregas where estado = 'aprobada'),
      'a_mejorar', (select count(*) from public.entregas where estado = 'a_mejorar'),
      'revisiones', (select count(*) from public.revisiones),
      'certificados', (select count(*) from public.certificados where revocado is null)));
end $$;

-- permisos: las RPC solo para personas con sesión, salvo verificar_certificado (también anon)
revoke all on function public.empezar_examen(text, text, text, text), public.enviar_examen(uuid, int[]), public.enviar_entrega(text, text, text, text, text),
  public.mi_entrega(text), public.pedir_entrega_para_revisar(text, uuid), public.enviar_revision(uuid, jsonb, text), public.emitir_certificado(text, text),
  public.revocar_certificado(text), public.verificar_certificado(text), public.estado_evaluacion(), public.admin_resumen() from public, anon;
grant execute on function public.empezar_examen(text, text, text, text), public.enviar_examen(uuid, int[]), public.enviar_entrega(text, text, text, text, text),
  public.mi_entrega(text), public.pedir_entrega_para_revisar(text, uuid), public.enviar_revision(uuid, jsonb, text), public.emitir_certificado(text, text),
  public.revocar_certificado(text), public.verificar_certificado(text), public.estado_evaluacion(), public.admin_resumen() to authenticated;
grant execute on function public.verificar_certificado(text) to anon;

