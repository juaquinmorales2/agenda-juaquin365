-- Agenda Juaquin 365: reservas de videollamadas (18 a 20 h, America/Montevideo)
-- Seguro con RLS: el público solo puede ver horarios ocupados (sin datos) y reservar por función.

create extension if not exists pgcrypto;

create table if not exists public.agenda_reservas (
  id          uuid primary key default gen_random_uuid(),
  inicio      timestamptz not null,
  nombre      text not null check (char_length(nombre) between 2 and 80),
  empresa     text check (char_length(empresa) <= 100),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 120),
  whatsapp    text not null check (char_length(whatsapp) between 6 and 25),
  rubro       text check (char_length(rubro) <= 60),
  motivo      text check (char_length(motivo) <= 600),
  sala        text not null,
  estado      text not null default 'confirmada' check (estado in ('confirmada','cancelada','realizada')),
  origen      text default 'web',
  creado      timestamptz not null default now()
);

-- Un solo turno confirmado por horario
create unique index if not exists agenda_reservas_inicio_unico
  on public.agenda_reservas (inicio) where estado = 'confirmada';

alter table public.agenda_reservas enable row level security;
-- Sin políticas para anon/authenticated: nadie lee ni escribe la tabla directo.
revoke all on public.agenda_reservas from anon, authenticated;

-- Horarios ocupados (solo la hora, sin datos personales)
create or replace function public.agenda_ocupados(desde timestamptz, hasta timestamptz)
returns setof timestamptz
language sql
security definer
set search_path = public
as $$
  select inicio from public.agenda_reservas
  where estado = 'confirmada'
    and inicio >= desde and inicio < least(hasta, desde + interval '70 days')
  order by inicio;
$$;

-- Reservar un turno
create or replace function public.agenda_reservar(
  p_inicio timestamptz, p_nombre text, p_email text, p_whatsapp text,
  p_empresa text default null, p_rubro text default null, p_motivo text default null
) returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  loc timestamp := p_inicio at time zone 'America/Montevideo';
  v_sala text;
  v_id uuid;
begin
  if p_inicio < now() + interval '1 hour' then
    raise exception 'El horario ya pasó o es muy cercano' using errcode = 'P0001';
  end if;
  if p_inicio > now() + interval '60 days' then
    raise exception 'Solo se puede reservar hasta 60 días adelante' using errcode = 'P0001';
  end if;
  if extract(isodow from loc) not between 1 and 5
     or extract(hour from loc) not between 18 and 19
     or extract(minute from loc) not in (0, 30)
     or extract(second from loc) <> 0 then
    raise exception 'Horario fuera de agenda (lunes a viernes, 18 a 20 h)' using errcode = 'P0001';
  end if;
  if (select count(*) from agenda_reservas
      where lower(email) = lower(trim(p_email)) and estado = 'confirmada' and inicio > now()) >= 2 then
    raise exception 'Ya tenés reuniones agendadas con este email' using errcode = 'P0001';
  end if;

  v_sala := 'https://meet.jit.si/Juaquin365-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 10);

  begin
    insert into agenda_reservas (inicio, nombre, email, whatsapp, empresa, rubro, motivo, sala)
    values (p_inicio, trim(p_nombre), lower(trim(p_email)), trim(p_whatsapp),
            nullif(trim(p_empresa), ''), nullif(trim(p_rubro), ''), nullif(trim(p_motivo), ''), v_sala)
    returning id into v_id;
  exception when unique_violation then
    raise exception 'Ese horario se acaba de ocupar, elegí otro' using errcode = 'P0001';
  end;

  return json_build_object('id', v_id, 'sala', v_sala, 'inicio', p_inicio);
end;
$$;

revoke all on function public.agenda_ocupados(timestamptz, timestamptz) from public;
revoke all on function public.agenda_reservar(timestamptz, text, text, text, text, text, text) from public;
grant execute on function public.agenda_ocupados(timestamptz, timestamptz) to anon, authenticated;
grant execute on function public.agenda_reservar(timestamptz, text, text, text, text, text, text) to anon, authenticated;
