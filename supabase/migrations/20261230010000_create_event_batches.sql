-- Controle de lotes de eventos futuros
-- Reutiliza a tabela public.locations para o campo de estúdio.

create table if not exists public.event_batches (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (char_length(event_name) between 2 and 160),
  event_date date not null,
  batches_link text null check (batches_link is null or char_length(batches_link) <= 1024),
  location_id uuid null references public.locations (id) on delete set null,
  excel_file_path text null check (excel_file_path is null or char_length(excel_file_path) <= 512),
  excel_file_name text null check (excel_file_name is null or char_length(excel_file_name) <= 255),
  created_by_id text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_event_batches_event_date
  on public.event_batches (event_date asc);
create index if not exists idx_event_batches_location_id
  on public.event_batches (location_id);

-- Row Level Security (RLS)
alter table public.event_batches enable row level security;

-- Usuários autenticados podem consultar os registros de controle de lotes via Data API.
-- Escritas e uploads serão feitos pelo servidor (SUPABASE_SERVICE_ROLE_KEY) quando a tela for implementada.
create policy "event_batches_select_authenticated"
  on public.event_batches
  for select
  to authenticated
  using (true);
