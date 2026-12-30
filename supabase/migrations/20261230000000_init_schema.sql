-- Intern System Resolve — Schema inicial para Supabase (PostgreSQL)
-- Execute este script no SQL Editor do seu projeto Supabase.

-- 1. Tabela de colaboradores / perfis de acesso
create table if not exists public.people (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 2 and 128),
  email text not null unique check (char_length(email) <= 254),
  role text not null default 'user' check (role in ('admin', 'user')),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_people_name on public.people (name asc);
create index if not exists idx_people_user_id on public.people (user_id);

-- 2. Tabela de locais fixos (gerenciados por administradores)
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 128),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_locations_name_lower
  on public.locations (lower(name));
create index if not exists idx_locations_active_name
  on public.locations (active, name asc);

-- 3. Tabela de ocorrências
create table if not exists public.occurrences (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 128),
  category text not null check (category in ('people', 'equipment', 'horarios')),
  description text not null,
  equipment_id text null,
  location text null check (location is null or char_length(location) <= 128),
  sector text not null default 'operational',
  created_by_id text not null,
  assigned_to_id text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  resolved_at timestamptz null,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'cancelled'))
);

create index if not exists idx_occurrences_created_at
  on public.occurrences (created_at desc);
create index if not exists idx_occurrences_category_created_at
  on public.occurrences (category, created_at desc);

-- 4. Row Level Security (RLS)
-- Todas as operações administrativas e de escrita da aplicação passam pelo
-- servidor Next.js usando SUPABASE_SERVICE_ROLE_KEY (com checagem explícita
-- de sessão e papel via requireAuth/requireAdmin).
-- As políticas abaixo protegem os dados contra acesso direto indevido pela Data API.
alter table public.people enable row level security;
alter table public.locations enable row level security;
alter table public.occurrences enable row level security;

-- Usuário autenticado só lê o próprio perfil em `people` via Data API.
create policy "people_select_own"
  on public.people
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- Usuário autenticado pode ler apenas locais ativos via Data API.
create policy "locations_select_active"
  on public.locations
  for select
  to authenticated
  using (active = true);

-- Usuário autenticado só lê ocorrências não confidenciais (não 'people') via Data API.
create policy "occurrences_select_general"
  on public.occurrences
  for select
  to authenticated
  using (category <> 'people');
