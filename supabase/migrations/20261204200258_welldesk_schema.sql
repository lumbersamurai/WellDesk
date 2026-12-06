-- =====================================================================
-- WELLDESK · Esquema (versión ligera) para PostgreSQL / Supabase
--
-- Filosofía modular (tomada de Milpa), aplicada sin exagerar:
--   * Un solo esquema (public). Las tablas llevan el prefijo de su módulo:
--     core_, team_, agenda_, patients_, finance_, connect_, reports_.
--   * Llaves foráneas normales entre tablas (la integridad va primero).
--   * La independencia se cuida en el código: cada módulo en su carpeta
--     y sin importar archivos de otro (regla de lint).
--   * Una migración por módulo: supabase/migrations/0001_core.sql, etc.
--   * Sin tabla de eventos por ahora: se agrega cuando Connect la necesite.
--
-- Todas las tablas tienen RLS activado y sin acceso para anon.
-- Los permisos por rol se aplican en la base de datos.
-- =====================================================================

create extension if not exists btree_gist;   -- evita traslapes de horario/espacio

create type app_role           as enum ('admin', 'therapist');
create type space_kind         as enum ('private', 'shared');   -- consultorio exclusivo o en común
create type appointment_status as enum ('pending', 'confirmed', 'completed', 'cancelled', 'no_show');
create type booking_channel    as enum ('admin', 'web', 'instagram', 'whatsapp');

-- =====================================================================
-- MÓDULO · CORE (datos compartidos)
-- =====================================================================
create table core_profiles (               -- 1 fila por usuario con login
  id uuid primary key references auth.users(id) on delete cascade,
  role app_role not null,
  full_name text not null,
  phone text
);

create table core_locations (              -- sedes
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,               -- para URLs y SEO
  address text,
  city text,
  phone text,
  active boolean not null default true
);

create table core_spaces (                 -- consultorios (y, si se define, áreas en común)
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references core_locations(id) on delete restrict,
  name text not null,
  kind space_kind not null default 'private',
  active boolean not null default true
);

create table core_therapists (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references core_profiles(id) on delete cascade,
  public_bio text,                         -- se muestra en el sitio público
  active boolean not null default true
);

-- Qué consultorios puede usar cada terapeuta (puede ser en varias sedes)
create table core_therapist_spaces (
  therapist_id uuid references core_therapists(id) on delete cascade,
  space_id uuid references core_spaces(id) on delete cascade,
  primary key (therapist_id, space_id)
);

create table core_services (                -- catálogo de terapias
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  duration_min int not null check (duration_min > 0),
  base_price numeric(10,2) not null check (base_price >= 0),   -- precio de referencia
  active boolean not null default true
);

create table core_sales_sources (           -- origen de la venta
  id smallint primary key generated always as identity,
  code text not null unique,
  label text not null
);
insert into core_sales_sources (code, label) values
  ('advertising',       'Publicidad'),
  ('therapist_patient', 'Paciente de terapeuta'),
  ('independent',       'Cliente independiente'),
  ('word_of_mouth',     'Recomendación boca a boca');

create table core_clients (                 -- identidad básica del cliente
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,                              -- WhatsApp, formato internacional
  email text,
  instagram_user_id text unique,
  instagram_handle text,
  source_id smallint references core_sales_sources(id),
  referred_by_therapist_id uuid references core_therapists(id),
  created_at timestamptz not null default now()
);

-- Qué terapeuta atiende a qué cliente (lo llena Agenda al crear citas)
create table core_client_therapists (
  client_id uuid references core_clients(id) on delete cascade,
  therapist_id uuid references core_therapists(id) on delete cascade,
  primary key (client_id, therapist_id)
);

create table core_audit_log (
  id bigint generated always as identity primary key,
  actor uuid,
  action text not null,
  table_name text not null,
  record_id uuid,
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from core_profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function my_therapist_id() returns uuid
language sql stable security definer set search_path = public as $$
  select id from core_therapists where profile_id = auth.uid();
$$;

-- =====================================================================
-- MÓDULO · TEAM (gestión de terapeutas: terapias y precios individuales)
-- =====================================================================
create table team_therapist_services (     -- qué terapias da cada terapeuta y a qué precio
  therapist_id uuid references core_therapists(id) on delete cascade,
  service_id uuid references core_services(id) on delete cascade,
  price numeric(10,2) not null check (price >= 0),
  active boolean not null default true,
  primary key (therapist_id, service_id)
);

-- Contrato de Team: Agenda pide el precio aquí
create or replace function team_service_price(p_therapist uuid, p_service uuid)
returns numeric
language sql stable security definer set search_path = public as $$
  select price from team_therapist_services
  where therapist_id = p_therapist and service_id = p_service and active;
$$;

-- =====================================================================
-- MÓDULO · AGENDA (citas y disponibilidad)
-- =====================================================================

-- Horario semanal de cada terapeuta. space_id vacío = en cualquiera de sus consultorios.
create table agenda_availability_rules (
  id uuid primary key default gen_random_uuid(),
  therapist_id uuid not null references core_therapists(id) on delete cascade,
  space_id uuid references core_spaces(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),   -- 0 = domingo
  start_time time not null,
  end_time time not null check (end_time > start_time)
);

create table agenda_availability_exceptions (   -- vacaciones, días bloqueados
  id uuid primary key default gen_random_uuid(),
  therapist_id uuid not null references core_therapists(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  reason text
);

create table agenda_appointments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references core_clients(id),
  therapist_id uuid not null references core_therapists(id),
  space_id uuid not null references core_spaces(id),
  service_id uuid not null references core_services(id),
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  status appointment_status not null default 'pending',
  price_at_booking numeric(10,2) not null default 0,    -- el trigger lo reemplaza con el precio del terapeuta
  source_id smallint references core_sales_sources(id),
  channel booking_channel not null default 'admin',
  created_by uuid references core_profiles(id),
  created_at timestamptz not null default now(),

  -- El terapeuta solo puede usar consultorios que tiene asignados
  constraint therapist_can_use_space
    foreign key (therapist_id, space_id) references core_therapist_spaces (therapist_id, space_id),

  -- Un terapeuta no puede tener dos citas activas a la vez
  constraint no_overlap_therapist exclude using gist (
    therapist_id with =, tstzrange(starts_at, ends_at) with &&
  ) where (status in ('pending', 'confirmed')),

  -- Un consultorio atiende una cita a la vez
  constraint no_overlap_space exclude using gist (
    space_id with =, tstzrange(starts_at, ends_at) with &&
  ) where (status in ('pending', 'confirmed'))
);
create index on agenda_appointments (therapist_id, starts_at);
create index on agenda_appointments (space_id, starts_at);
create index on agenda_appointments (client_id);

-- Antes de guardar: toma el precio individual del terapeuta (contrato de Team)
create or replace function agenda_before_appointment_insert() returns trigger
language plpgsql security definer set search_path = public as $$
declare v_price numeric;
begin
  v_price := team_service_price(new.therapist_id, new.service_id);
  if v_price is null then
    raise exception 'El terapeuta no ofrece esta terapia o no tiene precio definido';
  end if;
  new.price_at_booking := v_price;
  return new;
end;
$$;
create trigger trg_appointment_before_insert
  before insert on agenda_appointments
  for each row execute function agenda_before_appointment_insert();

-- Después de guardar: registra que ese terapeuta atiende a ese cliente
create or replace function agenda_after_appointment_insert() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into core_client_therapists (client_id, therapist_id)
  values (new.client_id, new.therapist_id)
  on conflict do nothing;
  return new;
end;
$$;
create trigger trg_appointment_after_insert
  after insert on agenda_appointments
  for each row execute function agenda_after_appointment_insert();

-- =====================================================================
-- MÓDULO · PATIENTS (clientes y expedientes)
-- =====================================================================
create table patients_consents (
  client_id uuid primary key references core_clients(id) on delete cascade,
  privacy_accepted_at timestamptz,         -- aviso de privacidad
  whatsapp_opt_in_at timestamptz,          -- permiso para recordatorios
  updated_at timestamptz not null default now()
);

create table patients_clinical_notes (     -- expediente: solo el terapeuta autor
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references core_clients(id) on delete cascade,
  therapist_id uuid not null references core_therapists(id),
  appointment_id uuid references agenda_appointments(id) on delete set null,
  note text not null,                      -- considerar cifrado por columna
  created_at timestamptz not null default now()
);

-- =====================================================================
-- MÓDULO · FINANCE (pagos y comisiones)
-- =====================================================================
create table finance_payments (            -- hoy: cobro en efectivo en la sesión
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references agenda_appointments(id) on delete restrict,
  amount numeric(10,2) not null check (amount >= 0),
  method text not null default 'cash' check (method in ('cash', 'card', 'transfer')),
  paid_at timestamptz not null default now(),
  received_by uuid references core_profiles(id),
  note text
);
create index on finance_payments (appointment_id);

-- PENDIENTE: reglas de comisión (por terapia y terapeuta; porcentaje o monto
-- fijo; quién cobra). Se agrega en una migración posterior.

-- =====================================================================
-- MÓDULO · CONNECT (notificaciones, WhatsApp, Instagram)
-- =====================================================================
create table connect_reminders (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid not null references agenda_appointments(id) on delete cascade,
  channel text not null default 'whatsapp',
  template_name text not null,             -- plantilla aprobada por Meta
  scheduled_for timestamptz not null,
  status text not null default 'scheduled'
    check (status in ('scheduled', 'sent', 'failed', 'cancelled')),
  sent_at timestamptz,
  provider_message_id text,
  error text
);
create index on connect_reminders (status, scheduled_for);

create table connect_messages_log (        -- entrantes y salientes
  id uuid primary key default gen_random_uuid(),
  client_id uuid references core_clients(id),
  platform text not null check (platform in ('whatsapp', 'instagram')),
  direction text not null check (direction in ('in', 'out')),
  body text,
  provider_message_id text,
  created_at timestamptz not null default now()
);

-- =====================================================================
-- MÓDULO · REPORTS (solo lectura: vistas sobre los demás módulos)
-- =====================================================================
create view reports_appointments_by_source with (security_invoker = true) as
select
  date_trunc('month', a.starts_at) as month,
  s.label                          as source,
  a.therapist_id,
  a.space_id,
  a.service_id,
  count(*)                         as appointments,
  sum(a.price_at_booking)          as total_price
from agenda_appointments a
left join core_sales_sources s on s.id = a.source_id
where a.status in ('confirmed', 'completed')
group by 1, 2, 3, 4, 5;

revoke all on reports_appointments_by_source from anon;
revoke execute on function team_service_price(uuid, uuid) from public, anon;
grant execute on function team_service_price(uuid, uuid) to authenticated;

-- =====================================================================
-- SEGURIDAD · RLS: todo cerrado por defecto, se abre por rol
-- =====================================================================
alter table core_profiles            enable row level security;
alter table core_locations           enable row level security;
alter table core_spaces              enable row level security;
alter table core_therapists          enable row level security;
alter table core_therapist_spaces    enable row level security;
alter table core_services            enable row level security;
alter table core_sales_sources       enable row level security;
alter table core_clients             enable row level security;
alter table core_client_therapists   enable row level security;
alter table core_audit_log           enable row level security;
alter table team_therapist_services  enable row level security;
alter table agenda_availability_rules      enable row level security;
alter table agenda_availability_exceptions enable row level security;
alter table agenda_appointments            enable row level security;
alter table patients_consents        enable row level security;
alter table patients_clinical_notes  enable row level security;
alter table finance_payments         enable row level security;
alter table connect_reminders        enable row level security;
alter table connect_messages_log     enable row level security;

-- Administrador: operación completa (NO ve el expediente clínico)
create policy admin_all on core_profiles           for all using (is_admin()) with check (is_admin());
create policy admin_all on core_locations          for all using (is_admin()) with check (is_admin());
create policy admin_all on core_spaces             for all using (is_admin()) with check (is_admin());
create policy admin_all on core_therapists         for all using (is_admin()) with check (is_admin());
create policy admin_all on core_therapist_spaces   for all using (is_admin()) with check (is_admin());
create policy admin_all on core_services           for all using (is_admin()) with check (is_admin());
create policy admin_all on core_sales_sources      for all using (is_admin()) with check (is_admin());
create policy admin_all on core_clients            for all using (is_admin()) with check (is_admin());
create policy admin_all on core_client_therapists  for all using (is_admin()) with check (is_admin());
create policy admin_read on core_audit_log         for select using (is_admin());
create policy admin_all on team_therapist_services for all using (is_admin()) with check (is_admin());
create policy admin_all on agenda_availability_rules      for all using (is_admin()) with check (is_admin());
create policy admin_all on agenda_availability_exceptions for all using (is_admin()) with check (is_admin());
create policy admin_all on agenda_appointments            for all using (is_admin()) with check (is_admin());
create policy admin_all on patients_consents       for all using (is_admin()) with check (is_admin());
create policy admin_all on finance_payments        for all using (is_admin()) with check (is_admin());
create policy admin_all on connect_reminders       for all using (is_admin()) with check (is_admin());
create policy admin_all on connect_messages_log    for all using (is_admin()) with check (is_admin());

-- Catálogos que cualquier usuario con sesión puede consultar
create policy read_locations   on core_locations        for select using (auth.uid() is not null);
create policy read_spaces      on core_spaces           for select using (auth.uid() is not null);
create policy read_services    on core_services         for select using (auth.uid() is not null);
create policy read_sources     on core_sales_sources    for select using (auth.uid() is not null);
create policy read_therapists  on core_therapists       for select using (auth.uid() is not null);
create policy read_ther_spaces on core_therapist_spaces for select using (auth.uid() is not null);

-- Terapeuta: solo lo suyo
create policy own_profile on core_profiles for select using (id = auth.uid());

create policy my_clients on core_clients for select using (
  exists (select 1 from core_client_therapists ct
          where ct.client_id = core_clients.id and ct.therapist_id = my_therapist_id())
);
create policy my_links on core_client_therapists for select using (therapist_id = my_therapist_id());

create policy own_prices on team_therapist_services for select using (therapist_id = my_therapist_id());

create policy own_availability on agenda_availability_rules
  for all using (therapist_id = my_therapist_id()) with check (therapist_id = my_therapist_id());
create policy own_exceptions on agenda_availability_exceptions
  for all using (therapist_id = my_therapist_id()) with check (therapist_id = my_therapist_id());
create policy own_appointments on agenda_appointments
  for all using (therapist_id = my_therapist_id()) with check (therapist_id = my_therapist_id());

create policy my_consents on patients_consents for select using (
  exists (select 1 from core_client_therapists ct
          where ct.client_id = patients_consents.client_id and ct.therapist_id = my_therapist_id())
);

-- Expediente: SOLO el terapeuta autor (el administrador queda fuera a propósito)
create policy own_notes on patients_clinical_notes
  for all using (therapist_id = my_therapist_id()) with check (therapist_id = my_therapist_id());

-- Público (anon): sin acceso directo a ninguna tabla.
-- Disponibilidad y citas públicas pasan por una Edge Function con
-- validación, Cloudflare Turnstile y límite de peticiones.