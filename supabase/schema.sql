-- ============================================================
-- PORTAL DE CLIENTE REFRESKITO — esquema base (multi-cliente)
-- ============================================================

create type member_role as enum (
  'ceo_cliente',
  'ceo_agencia',
  'diseño',
  'cuentas',
  'gestor_ads',
  'gestor_ventas',
  'gestor_ecommerce'
);

create type piece_type as enum ('feed', 'story');
create type piece_format as enum ('image', 'video');
create type piece_status as enum ('draft', 'scheduled', 'published');
create type suggestion_tier as enum ('menor', 'moderado', 'rediseño');
create type approval_status as enum ('pendiente', 'aprobado', 'rechazado');
create type request_status as enum ('recibido', 'en_proceso', 'resuelto');
create type ad_status as enum ('activo', 'pausado', 'apagado');
create type sale_channel as enum ('instagram', 'whatsapp');
create type client_type as enum ('recurrente', 'nuevo');
create type lead_estado as enum ('pendiente', 'vendido', 'no_vendido');

-- ------------------------------------------------------------
-- Núcleo multi-cliente
-- ------------------------------------------------------------
create table clients (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  brand_json jsonb default '{}',
  plan_tier text,
  active boolean default true,
  created_at timestamptz default now()
);

create table client_members (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role member_role not null,
  created_at timestamptz default now(),
  unique (client_id, user_id, role)
);

create table pillars (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  name text not null
);

-- ------------------------------------------------------------
-- Calendario de contenido
-- ------------------------------------------------------------
create table content_pieces (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  scheduled_date date not null,
  type piece_type not null,
  format piece_format not null,
  objetivo text,
  caption text,
  drive_url text,
  thumbnail_url text,
  status piece_status default 'draft',
  created_at timestamptz default now()
);

create table content_piece_pillars (
  content_piece_id uuid references content_pieces(id) on delete cascade,
  pillar_id uuid references pillars(id) on delete cascade,
  primary key (content_piece_id, pillar_id)
);

create table billing_limits (
  id uuid primary key default gen_random_uuid(),
  client_id uuid unique references clients(id) on delete cascade,
  free_pool_monthly integer default 15  -- solo aplica a piezas tipo 'feed'
);

create table suggestions (
  id uuid primary key default gen_random_uuid(),
  content_piece_id uuid references content_pieces(id) on delete cascade,
  author_user_id uuid references auth.users(id),
  text text not null,
  tier suggestion_tier,          -- null si la pieza es 'story' (no se factura)
  is_billable boolean default false,
  cost_usd numeric(10,2) default 0,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- Actividades generales
-- ------------------------------------------------------------
create table approvals (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  title text not null,
  doc_url text,
  due_date date,
  status approval_status default 'pendiente',
  resolved_at timestamptz,
  created_at timestamptz default now()
);

create table client_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  title text not null,
  status request_status default 'recibido',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table team_tasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  title text not null,
  responsible_user_id uuid references auth.users(id),
  status text default 'en_proceso',
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- ADS y rentabilidad
-- ------------------------------------------------------------
create table ads (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  name text not null,
  color_label text,
  start_date date not null,
  daily_budget numeric(10,2) not null,
  status ad_status default 'activo',
  created_at timestamptz default now()
);

create table ad_checkpoints (
  id uuid primary key default gen_random_uuid(),
  ad_id uuid references ads(id) on delete cascade,
  period_start date not null,
  period_end date not null,
  created_at timestamptz default now()
);

create table ad_sales_entries (
  id uuid primary key default gen_random_uuid(),
  checkpoint_id uuid references ad_checkpoints(id) on delete cascade,
  ad_id uuid references ads(id) on delete cascade,
  servicio text not null,
  canal sale_channel not null,
  tipo_cliente client_type not null,
  cantidad integer not null,
  monto_total numeric(10,2) not null,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- Leads / ecommerce
-- ------------------------------------------------------------
create table leads (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade,
  ad_id uuid references ads(id),
  nombre text not null,
  apellido text,
  telefono text not null,
  fecha_extraccion date default current_date,
  registrado_por uuid references auth.users(id),
  estado_venta lead_estado default 'pendiente',
  validado_por uuid references auth.users(id),
  fecha_validacion timestamptz,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- Banners de venta cruzada (espacios publicitarios de la agencia)
-- ------------------------------------------------------------
create table banners (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references clients(id) on delete cascade, -- null = todos los clientes
  title text not null,
  image_url text not null,
  link_url text,
  cta_text text default 'Ver más',
  active boolean default true,
  start_date date,
  end_date date,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table clients enable row level security;
alter table client_members enable row level security;
alter table content_pieces enable row level security;
alter table suggestions enable row level security;
alter table billing_limits enable row level security;
alter table approvals enable row level security;
alter table client_requests enable row level security;
alter table team_tasks enable row level security;
alter table ads enable row level security;
alter table ad_checkpoints enable row level security;
alter table ad_sales_entries enable row level security;
alter table leads enable row level security;
alter table banners enable row level security;

-- Helper: ¿el usuario pertenece a este cliente con alguno de estos roles?
create or replace function has_role(p_client_id uuid, p_roles member_role[])
returns boolean as $$
  select exists (
    select 1 from client_members
    where client_members.client_id = p_client_id
    and client_members.user_id = auth.uid()
    and client_members.role = any(p_roles)
  );
$$ language sql security definer;

-- Lectura general: cualquier miembro del cliente ve el calendario
create policy "calendario_lectura" on content_pieces for select
  using (has_role(client_id, array['ceo_cliente','ceo_agencia','diseño','cuentas','gestor_ads','gestor_ventas','gestor_ecommerce']::member_role[]));

-- Edición: solo diseño y CEO agencia
create policy "calendario_edicion" on content_pieces for insert
  with check (has_role(client_id, array['diseño','ceo_agencia']::member_role[]));
create policy "calendario_update" on content_pieces for update
  using (has_role(client_id, array['diseño','ceo_agencia']::member_role[]));

-- Sugerencias: CEO cliente las crea, diseño/agencia las resuelve
create policy "sugerencias_lectura" on suggestions for select
  using (exists (
    select 1 from content_pieces cp where cp.id = suggestions.content_piece_id
    and has_role(cp.client_id, array['ceo_cliente','ceo_agencia','diseño','cuentas']::member_role[])
  ));
create policy "sugerencias_insert" on suggestions for insert
  with check (exists (
    select 1 from content_pieces cp where cp.id = suggestions.content_piece_id
    and has_role(cp.client_id, array['ceo_cliente','ceo_agencia']::member_role[])
  ));

-- Facturación (billing_limits, suggestions.cost_usd visibles): CEOs y cuentas
create policy "facturacion_lectura" on billing_limits for select
  using (has_role(client_id, array['ceo_cliente','ceo_agencia','cuentas']::member_role[]));

-- ADS: gestor_ads y ceo_agencia editan; ceo_cliente y cuentas solo ven
create policy "ads_lectura" on ads for select
  using (has_role(client_id, array['ceo_cliente','ceo_agencia','cuentas','gestor_ads']::member_role[]));
create policy "ads_edicion" on ads for insert
  with check (has_role(client_id, array['gestor_ads','ceo_agencia']::member_role[]));
create policy "ads_update" on ads for update
  using (has_role(client_id, array['gestor_ads','ceo_agencia']::member_role[]));

-- Checkpoints de venta: gestor_ads o gestor_ventas cargan
create policy "checkpoints_insert" on ad_sales_entries for insert
  with check (exists (
    select 1 from ads a where a.id = ad_sales_entries.ad_id
    and has_role(a.client_id, array['gestor_ads','gestor_ventas','ceo_agencia']::member_role[])
  ));
create policy "checkpoints_lectura" on ad_sales_entries for select
  using (exists (
    select 1 from ads a where a.id = ad_sales_entries.ad_id
    and has_role(a.client_id, array['ceo_cliente','ceo_agencia','cuentas','gestor_ads']::member_role[])
  ));

-- Leads: gestor_ecommerce carga, ceo_agencia valida, ceo_cliente ve el %
create policy "leads_insert" on leads for insert
  with check (has_role(client_id, array['gestor_ecommerce','ceo_agencia']::member_role[]));
create policy "leads_lectura" on leads for select
  using (has_role(client_id, array['ceo_cliente','ceo_agencia','gestor_ecommerce']::member_role[]));
create policy "leads_validacion" on leads for update
  using (has_role(client_id, array['ceo_agencia']::member_role[]));

-- Banners: cualquier miembro los ve; solo ceo_agencia los sube
create policy "banners_lectura" on banners for select
  using (client_id is null or has_role(client_id, array['ceo_cliente','ceo_agencia','diseño','cuentas','gestor_ads','gestor_ventas','gestor_ecommerce']::member_role[]));
create policy "banners_insert" on banners for insert
  with check (has_role(client_id, array['ceo_agencia']::member_role[]) or client_id is null);
