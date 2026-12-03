-- =====================================================================
-- FASE 2 — Conteúdo: concursos, cargos, matérias e tópicos
-- Como usar: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
-- Rode DEPOIS do 0001_perfis.sql. Pode rodar mais de uma vez.
-- =====================================================================

-- 1) CONCURSOS (ex.: Governo do Maranhão — Edital 01/2026)
create table if not exists public.concursos (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  orgaos text not null default '',
  banca text not null default '',
  data_prova date,
  inscricoes_inicio date,
  inscricoes_fim date,
  edital_url text,
  -- só os "publicado" aparecem para os alunos
  status text not null default 'rascunho' check (status in ('rascunho', 'publicado')),
  criado_em timestamptz not null default now()
);

-- 2) CARGOS de cada concurso
create table if not exists public.cargos (
  id uuid primary key default gen_random_uuid(),
  concurso_id uuid not null references public.concursos (id) on delete cascade,
  nome text not null,
  escolaridade text not null default '',
  -- true = basta ensino médio; false = mostra o alerta "Exige curso técnico"
  so_ensino_medio boolean not null default true,
  vagas integer,
  salario numeric(10, 2),
  turno text,
  qtd_gerais integer not null default 20,
  qtd_especificas integer not null default 30,
  peso_gerais numeric(4, 2) not null default 1,
  peso_especificas numeric(4, 2) not null default 2,
  nota_minima numeric(4, 2) not null default 6,
  criado_em timestamptz not null default now(),
  unique (concurso_id, nome)
);

-- 3) MATÉRIAS. "compartilhada" = a mesma matéria vale para vários cargos
--    (ex.: Língua Portuguesa nos dois editais). O progresso nela é um só.
create table if not exists public.materias (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  tipo text not null check (tipo in ('geral', 'especifica')),
  compartilhada boolean not null default false,
  criado_em timestamptz not null default now()
);

-- 4) Quais matérias caem em cada cargo, e em que ordem
create table if not exists public.cargo_materias (
  cargo_id uuid not null references public.cargos (id) on delete cascade,
  materia_id uuid not null references public.materias (id) on delete cascade,
  ordem integer not null default 0,
  primary key (cargo_id, materia_id)
);

-- 5) TÓPICOS de cada matéria (o que o aluno marca como concluído)
create table if not exists public.topicos (
  id uuid primary key default gen_random_uuid(),
  materia_id uuid not null references public.materias (id) on delete cascade,
  titulo text not null,
  ordem integer not null default 0,
  criado_em timestamptz not null default now(),
  unique (materia_id, titulo)
);

-- Índices para as buscas ficarem rápidas
create index if not exists cargos_concurso_idx on public.cargos (concurso_id);
create index if not exists cargo_materias_materia_idx on public.cargo_materias (materia_id);
create index if not exists topicos_materia_idx on public.topicos (materia_id);

-- 6) O perfil do aluno passa a apontar para o concurso e o cargo escolhidos
alter table public.profiles
  drop constraint if exists profiles_concurso_fk,
  add constraint profiles_concurso_fk
    foreign key (concurso_id) references public.concursos (id) on delete set null;
alter table public.profiles
  drop constraint if exists profiles_cargo_fk,
  add constraint profiles_cargo_fk
    foreign key (cargo_id) references public.cargos (id) on delete set null;

-- 7) RLS: todo mundo LÊ o conteúdo publicado; só admin CRIA, EDITA e APAGA.
alter table public.concursos enable row level security;
alter table public.cargos enable row level security;
alter table public.materias enable row level security;
alter table public.cargo_materias enable row level security;
alter table public.topicos enable row level security;

-- Leitura
drop policy if exists "todos leem concursos publicados" on public.concursos;
create policy "todos leem concursos publicados"
  on public.concursos for select
  to anon, authenticated
  using (status = 'publicado' or (select public.e_admin()));

drop policy if exists "todos leem cargos de concursos publicados" on public.cargos;
create policy "todos leem cargos de concursos publicados"
  on public.cargos for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.concursos c
      where c.id = concurso_id and c.status = 'publicado'
    )
    or (select public.e_admin())
  );

drop policy if exists "todos leem materias" on public.materias;
create policy "todos leem materias"
  on public.materias for select to anon, authenticated using (true);

drop policy if exists "todos leem cargo_materias" on public.cargo_materias;
create policy "todos leem cargo_materias"
  on public.cargo_materias for select to anon, authenticated using (true);

drop policy if exists "todos leem topicos" on public.topicos;
create policy "todos leem topicos"
  on public.topicos for select to anon, authenticated using (true);

-- Escrita: só admin (uma regra por tabela, valendo para inserir, editar e apagar)
drop policy if exists "admin edita concursos" on public.concursos;
create policy "admin edita concursos" on public.concursos for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

drop policy if exists "admin edita cargos" on public.cargos;
create policy "admin edita cargos" on public.cargos for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

drop policy if exists "admin edita materias" on public.materias;
create policy "admin edita materias" on public.materias for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

drop policy if exists "admin edita cargo_materias" on public.cargo_materias;
create policy "admin edita cargo_materias" on public.cargo_materias for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

drop policy if exists "admin edita topicos" on public.topicos;
create policy "admin edita topicos" on public.topicos for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

-- Visitantes sem login só podem ler (a página de vendas mostra os concursos)
revoke insert, update, delete on
  public.concursos, public.cargos, public.materias, public.cargo_materias, public.topicos
  from anon;
grant select on
  public.concursos, public.cargos, public.materias, public.cargo_materias, public.topicos
  to anon, authenticated;
grant insert, update, delete on
  public.concursos, public.cargos, public.materias, public.cargo_materias, public.topicos
  to authenticated;

-- Visitantes precisam poder chamar e_admin() (ela responde "não" para eles)
grant execute on function public.e_admin() to anon;

-- 8) O aluno só pode escolher um cargo que seja do concurso escolhido
create or replace function public.conferir_cargo_do_perfil()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.cargo_id is not null and not exists (
    select 1 from public.cargos
    where id = new.cargo_id and concurso_id = new.concurso_id
  ) then
    raise exception 'O cargo escolhido não pertence a este concurso.';
  end if;
  return new;
end;
$$;

drop trigger if exists conferir_cargo on public.profiles;
create trigger conferir_cargo
  before insert or update of concurso_id, cargo_id on public.profiles
  for each row execute function public.conferir_cargo_do_perfil();

revoke execute on function public.conferir_cargo_do_perfil() from public, anon, authenticated;
