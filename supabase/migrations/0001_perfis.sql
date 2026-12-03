-- =====================================================================
-- FASE 1 — Tabela de perfis dos alunos
-- Como usar: copie TODO este arquivo, cole no Supabase em
-- "SQL Editor" > "New query" e clique em "Run".
-- Pode rodar mais de uma vez sem problema.
-- =====================================================================

-- 1) Tabela "profiles": um registro por pessoa cadastrada.
--    O id é o mesmo do login (auth.users).
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nome text not null default '',
  papel text not null default 'aluno' check (papel in ('aluno', 'admin')),
  -- concurso e cargo escolhidos no onboarding (as tabelas chegam na Fase 2)
  concurso_id uuid,
  cargo_id uuid,
  -- dias da semana de estudo: 0 = domingo ... 6 = sábado (padrão: seg a sáb)
  dias_estudo smallint[] not null default '{1,2,3,4,5,6}',
  horas_dia numeric(3, 1) not null default 2 check (horas_dia > 0 and horas_dia <= 12),
  xp integer not null default 0,
  -- data e hora em que aceitou os Termos de Uso e a Política de Privacidade
  aceite_termos_em timestamptz,
  criado_em timestamptz not null default now()
);

-- 2) Função que diz se quem está logado é admin.
--    "security definer" deixa ela ler a tabela sem cair no próprio RLS.
create or replace function public.e_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and papel = 'admin'
  );
$$;

-- 3) RLS: liga a proteção por linha. Sem uma regra, ninguém vê nada.
alter table public.profiles enable row level security;

drop policy if exists "aluno ve o proprio perfil" on public.profiles;
create policy "aluno ve o proprio perfil"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id or (select public.e_admin()));

drop policy if exists "aluno edita o proprio perfil" on public.profiles;
create policy "aluno edita o proprio perfil"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Ninguém cria nem apaga perfil pelo site: quem cria é o gatilho abaixo,
-- e quem apaga é a exclusão da conta (Fase 6).

-- 4) Permissões por coluna: o aluno só pode mudar estes campos.
--    Assim ninguém consegue virar "admin", mexer no XP ou forjar a data do aceite.
revoke all on public.profiles from anon;
revoke insert, update, delete on public.profiles from authenticated;
grant select on public.profiles to authenticated;
grant update (nome, concurso_id, cargo_id, dias_estudo, horas_dia)
  on public.profiles to authenticated;

-- 5) Gatilho: quando alguém se cadastra, cria o perfil automaticamente.
--    Se o cadastro foi por e-mail com a caixa dos Termos marcada,
--    já grava a data e hora do aceite (hora do servidor, não do navegador).
create or replace function public.criar_perfil_novo_usuario()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, nome, aceite_termos_em)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'nome',
      new.raw_user_meta_data ->> 'full_name', -- nome que vem do Google
      ''
    ),
    case when new.raw_user_meta_data ->> 'aceite_termos' = 'true' then now() end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists ao_criar_usuario on auth.users;
create trigger ao_criar_usuario
  after insert on auth.users
  for each row execute function public.criar_perfil_novo_usuario();

-- 6) Aceite dos Termos para quem entrou com Google (não passou pela caixinha).
--    O site chama esta função; a data e hora vêm do servidor.
create or replace function public.aceitar_termos()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles
  set aceite_termos_em = now()
  where id = (select auth.uid()) and aceite_termos_em is null;
$$;

-- Só quem está logado pode chamar as funções
revoke execute on function public.aceitar_termos() from public, anon;
grant execute on function public.aceitar_termos() to authenticated;
-- e_admin() responde "não" para visitantes; eles precisam poder chamá-la (Fase 2)
revoke execute on function public.e_admin() from public;
grant execute on function public.e_admin() to anon, authenticated;
revoke execute on function public.criar_perfil_novo_usuario() from public, anon, authenticated;
