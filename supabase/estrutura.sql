-- ROTA FORTE — estrutura do banco de dados (Supabase / PostgreSQL)
-- Execute o arquivo inteiro no Supabase > SQL Editor > New query > Run.

create extension if not exists pgcrypto;

create table if not exists public.pessoas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  tipo text not null default 'motorista' check (tipo in ('motorista', 'ajudante', 'cliente', 'responsavel')),
  cpf text,
  telefone text,
  email text,
  cnh text,
  categoria_cnh text,
  cidade text,
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pessoas_user_cpf_unique unique (user_id, cpf)
);

create table if not exists public.caminhoes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  placa text not null,
  marca text,
  modelo text not null,
  ano integer check (ano is null or (ano >= 1950 and ano <= 2100)),
  capacidade_ton numeric(8,2) check (capacidade_ton is null or capacidade_ton >= 0),
  status text not null default 'disponivel' check (status in ('disponivel', 'em_viagem', 'manutencao')),
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint caminhoes_user_placa_unique unique (user_id, placa)
);

create table if not exists public.rotas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nome text not null,
  origem text not null,
  destino text not null,
  distancia_km numeric(10,2) not null default 0 check (distancia_km >= 0),
  pedagios numeric(10,2) not null default 0 check (pedagios >= 0),
  motorista_id uuid references public.pessoas(id) on delete set null,
  caminhao_id uuid references public.caminhoes(id) on delete set null,
  data_saida date,
  status text not null default 'planejada' check (status in ('planejada', 'em_andamento', 'concluida', 'cancelada')),
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists pessoas_user_id_idx on public.pessoas(user_id);
create index if not exists caminhoes_user_id_idx on public.caminhoes(user_id);
create index if not exists rotas_user_id_idx on public.rotas(user_id);
create index if not exists rotas_data_saida_idx on public.rotas(data_saida);

-- Segurança: cada usuário autenticado só consulta e altera seus próprios registros.
alter table public.pessoas enable row level security;
alter table public.caminhoes enable row level security;
alter table public.rotas enable row level security;

grant select, insert, update, delete on public.pessoas to authenticated;
grant select, insert, update, delete on public.caminhoes to authenticated;
grant select, insert, update, delete on public.rotas to authenticated;

drop policy if exists "pessoas_select_own" on public.pessoas;
drop policy if exists "pessoas_insert_own" on public.pessoas;
drop policy if exists "pessoas_update_own" on public.pessoas;
drop policy if exists "pessoas_delete_own" on public.pessoas;
create policy "pessoas_select_own" on public.pessoas for select to authenticated using ((select auth.uid()) = user_id);
create policy "pessoas_insert_own" on public.pessoas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "pessoas_update_own" on public.pessoas for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "pessoas_delete_own" on public.pessoas for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "caminhoes_select_own" on public.caminhoes;
drop policy if exists "caminhoes_insert_own" on public.caminhoes;
drop policy if exists "caminhoes_update_own" on public.caminhoes;
drop policy if exists "caminhoes_delete_own" on public.caminhoes;
create policy "caminhoes_select_own" on public.caminhoes for select to authenticated using ((select auth.uid()) = user_id);
create policy "caminhoes_insert_own" on public.caminhoes for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "caminhoes_update_own" on public.caminhoes for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "caminhoes_delete_own" on public.caminhoes for delete to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "rotas_select_own" on public.rotas;
drop policy if exists "rotas_insert_own" on public.rotas;
drop policy if exists "rotas_update_own" on public.rotas;
drop policy if exists "rotas_delete_own" on public.rotas;
create policy "rotas_select_own" on public.rotas for select to authenticated using ((select auth.uid()) = user_id);
create policy "rotas_insert_own" on public.rotas for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "rotas_update_own" on public.rotas for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "rotas_delete_own" on public.rotas for delete to authenticated using ((select auth.uid()) = user_id);

-- A data de atualização muda automaticamente quando um registro é editado.
create or replace function public.atualizar_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists pessoas_updated_at on public.pessoas;
create trigger pessoas_updated_at before update on public.pessoas for each row execute function public.atualizar_updated_at();
drop trigger if exists caminhoes_updated_at on public.caminhoes;
create trigger caminhoes_updated_at before update on public.caminhoes for each row execute function public.atualizar_updated_at();
drop trigger if exists rotas_updated_at on public.rotas;
create trigger rotas_updated_at before update on public.rotas for each row execute function public.atualizar_updated_at();
