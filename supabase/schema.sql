-- ============================================================
-- LernyMart — Parrilla de contenido
-- Ejecuta este script en el SQL Editor de Supabase (proyecto nuevo).
-- ============================================================

-- Tabla principal
create table if not exists public.parrillas_contenido (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  titulo text,
  fecha_desde date not null,
  fecha_hasta date not null,
  parametros jsonb not null default '{}'::jsonb,
  investigacion_competencia jsonb not null default '{}'::jsonb,
  pilares jsonb not null default '[]'::jsonb,
  filas jsonb not null default '[]'::jsonb,
  resumen_ejecutivo jsonb not null default '{}'::jsonb,
  estado text not null default 'borrador'
    check (estado in ('borrador', 'editada', 'exportada'))
);

create index if not exists parrillas_contenido_created_at_idx
  on public.parrillas_contenido (created_at desc);

-- Actualizar updated_at automáticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists parrillas_contenido_updated_at on public.parrillas_contenido;
create trigger parrillas_contenido_updated_at
  before update on public.parrillas_contenido
  for each row execute function public.set_updated_at();

-- RLS: herramienta interna sin login.
-- El frontend no escribe directo a la DB: usa API routes con SERVICE_ROLE.
-- Bloqueamos acceso público vía anon key por seguridad.
alter table public.parrillas_contenido enable row level security;

-- Sin policies para anon/authenticated = nadie accede por la Data API pública.
-- (El service role bypasea RLS.)

comment on table public.parrillas_contenido is
  'Parrillas de contenido generadas por el equipo de marketing LernyMart';
