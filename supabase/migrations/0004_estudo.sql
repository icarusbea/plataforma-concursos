-- =====================================================================
-- FASE 3 — Estudo: aulas, flashcards, questões, materiais e o progresso
-- de cada aluno (tópicos concluídos, respostas, revisões, dias estudados).
-- Como usar: cole TODO este arquivo no "SQL Editor" do Supabase e clique em "Run".
-- Rode DEPOIS do 0003. Pode rodar mais de uma vez.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 0) Funções de apoio
-- ---------------------------------------------------------------------

-- Data de hoje no horário de Brasília
create or replace function public.hoje_brasil()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone 'America/Sao_Paulo')::date;
$$;

-- Quem pode ver aulas, flashcards, questões e materiais.
-- POR ENQUANTO: qualquer pessoa logada. Na Fase 5 (pagamento) esta função
-- passa a exigir assinatura ativa ou teste grátis — e as regras abaixo
-- já passam a valer sem mexer em mais nada.
create or replace function public.tem_acesso()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null;
$$;

grant execute on function public.hoje_brasil() to anon, authenticated;
revoke execute on function public.tem_acesso() from public;
grant execute on function public.tem_acesso() to anon, authenticated;

-- ---------------------------------------------------------------------
-- 1) CONTEÚDO DA PLATAFORMA (a admin cria; o aluno só lê o publicado)
-- ---------------------------------------------------------------------

-- Aula em texto (uma por tópico), escrita em Markdown
create table if not exists public.aulas (
  id uuid primary key default gen_random_uuid(),
  topico_id uuid not null unique references public.topicos (id) on delete cascade,
  texto text not null default '',
  status text not null default 'rascunho' check (status in ('rascunho', 'revisado', 'publicado')),
  gerado_por_ia boolean not null default false,
  revisado_em timestamptz,
  criado_em timestamptz not null default now()
);

create table if not exists public.flashcards (
  id uuid primary key default gen_random_uuid(),
  topico_id uuid not null references public.topicos (id) on delete cascade,
  frente text not null,
  verso text not null,
  status text not null default 'rascunho' check (status in ('rascunho', 'revisado', 'publicado')),
  criado_em timestamptz not null default now()
);

-- Questões no estilo da banca. "alternativas" é uma lista com 5 textos (A a E).
create table if not exists public.questoes (
  id uuid primary key default gen_random_uuid(),
  topico_id uuid not null references public.topicos (id) on delete cascade,
  enunciado text not null,
  alternativas jsonb not null check (jsonb_typeof(alternativas) = 'array'),
  correta text not null check (correta in ('A', 'B', 'C', 'D', 'E')),
  explicacao text not null default '',
  banca_estilo text not null default 'FCC',
  status text not null default 'rascunho' check (status in ('rascunho', 'revisado', 'publicado')),
  criado_em timestamptz not null default now()
);

-- Materiais oficiais cadastrados pela admin (lei seca, PDFs, vídeos próprios)
create table if not exists public.materiais (
  id uuid primary key default gen_random_uuid(),
  topico_id uuid not null references public.topicos (id) on delete cascade,
  tipo text not null check (tipo in ('link', 'pdf', 'video', 'imagem')),
  titulo text not null,
  url text,
  arquivo text, -- caminho no Supabase Storage (Fase 4)
  oficial boolean not null default true,
  criado_em timestamptz not null default now()
);

create index if not exists flashcards_topico_idx on public.flashcards (topico_id);
create index if not exists questoes_topico_idx on public.questoes (topico_id);
create index if not exists materiais_topico_idx on public.materiais (topico_id);

alter table public.aulas enable row level security;
alter table public.flashcards enable row level security;
alter table public.questoes enable row level security;
alter table public.materiais enable row level security;

drop policy if exists "aluno le aulas publicadas" on public.aulas;
create policy "aluno le aulas publicadas" on public.aulas for select to authenticated
  using ((status = 'publicado' and (select public.tem_acesso())) or (select public.e_admin()));

drop policy if exists "aluno le flashcards publicados" on public.flashcards;
create policy "aluno le flashcards publicados" on public.flashcards for select to authenticated
  using ((status = 'publicado' and (select public.tem_acesso())) or (select public.e_admin()));

drop policy if exists "aluno le questoes publicadas" on public.questoes;
create policy "aluno le questoes publicadas" on public.questoes for select to authenticated
  using ((status = 'publicado' and (select public.tem_acesso())) or (select public.e_admin()));

drop policy if exists "aluno le materiais" on public.materiais;
create policy "aluno le materiais" on public.materiais for select to authenticated
  using ((select public.tem_acesso()) or (select public.e_admin()));

drop policy if exists "admin edita aulas" on public.aulas;
create policy "admin edita aulas" on public.aulas for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));
drop policy if exists "admin edita flashcards" on public.flashcards;
create policy "admin edita flashcards" on public.flashcards for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));
drop policy if exists "admin edita questoes" on public.questoes;
create policy "admin edita questoes" on public.questoes for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));
drop policy if exists "admin edita materiais" on public.materiais;
create policy "admin edita materiais" on public.materiais for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

revoke all on public.aulas, public.flashcards, public.questoes, public.materiais from anon;
grant select, insert, update, delete on
  public.aulas, public.flashcards, public.questoes, public.materiais to authenticated;

-- ---------------------------------------------------------------------
-- 2) DADOS DE CADA ALUNO (só o próprio aluno lê e escreve)
--    "user_id" é preenchido sozinho com quem está logado.
-- ---------------------------------------------------------------------

-- Tópicos que o aluno marcou como concluídos
create table if not exists public.progresso_topicos (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  topico_id uuid not null references public.topicos (id) on delete cascade,
  concluido_em timestamptz not null default now(),
  primary key (user_id, topico_id)
);

-- Cada resposta dada a uma questão ("acertou" é calculado pelo banco)
create table if not exists public.respostas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  questao_id uuid not null references public.questoes (id) on delete cascade,
  alternativa text not null check (alternativa in ('A', 'B', 'C', 'D', 'E')),
  acertou boolean not null default false,
  respondida_em timestamptz not null default now()
);
create index if not exists respostas_user_idx on public.respostas (user_id, questao_id);

-- Repetição espaçada: quando cada flashcard volta para o aluno
create table if not exists public.flashcard_revisoes (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  flashcard_id uuid not null references public.flashcards (id) on delete cascade,
  proxima_revisao date not null,
  intervalo integer not null default 0 check (intervalo between 0 and 365),
  facilidade numeric(3, 2) not null default 2.5 check (facilidade between 1.3 and 3),
  revisado_em timestamptz not null default now(),
  primary key (user_id, flashcard_id)
);

-- Dias em que o aluno estudou (botão "Estudei hoje") — base da sequência
create table if not exists public.dias_estudo (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  data date not null default public.hoje_brasil(),
  minutos integer not null default 0 check (minutos between 0 and 1440),
  primary key (user_id, data)
);

-- Erros reportados nas questões (a admin vê na Fase 4)
create table if not exists public.reportes_erro (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  questao_id uuid not null references public.questoes (id) on delete cascade,
  mensagem text not null check (char_length(mensagem) between 3 and 1000),
  status text not null default 'aberto' check (status in ('aberto', 'corrigido', 'arquivado')),
  criado_em timestamptz not null default now()
);

-- Links e anotações do próprio aluno em cada tópico
create table if not exists public.meus_materiais (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  topico_id uuid not null references public.topicos (id) on delete cascade,
  titulo text not null check (char_length(titulo) between 1 and 200),
  url text check (url is null or url ~* '^https?://'),
  nota text check (char_length(nota) <= 5000),
  criado_em timestamptz not null default now()
);
create index if not exists meus_materiais_user_idx on public.meus_materiais (user_id, topico_id);

alter table public.progresso_topicos enable row level security;
alter table public.respostas enable row level security;
alter table public.flashcard_revisoes enable row level security;
alter table public.dias_estudo enable row level security;
alter table public.reportes_erro enable row level security;
alter table public.meus_materiais enable row level security;

-- Uma regra por tabela: o aluno só mexe nas linhas que são dele
drop policy if exists "so o proprio aluno" on public.progresso_topicos;
create policy "so o proprio aluno" on public.progresso_topicos for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "so o proprio aluno" on public.respostas;
create policy "so o proprio aluno" on public.respostas for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "so o proprio aluno" on public.flashcard_revisoes;
create policy "so o proprio aluno" on public.flashcard_revisoes for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "so o proprio aluno" on public.dias_estudo;
create policy "so o proprio aluno" on public.dias_estudo for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

drop policy if exists "so o proprio aluno" on public.meus_materiais;
create policy "so o proprio aluno" on public.meus_materiais for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Reportes: o aluno cria e vê os seus; a admin vê e muda todos
drop policy if exists "aluno reporta" on public.reportes_erro;
create policy "aluno reporta" on public.reportes_erro for insert to authenticated
  with check ((select auth.uid()) = user_id);
drop policy if exists "aluno ve seus reportes" on public.reportes_erro;
create policy "aluno ve seus reportes" on public.reportes_erro for select to authenticated
  using ((select auth.uid()) = user_id or (select public.e_admin()));
drop policy if exists "admin cuida dos reportes" on public.reportes_erro;
create policy "admin cuida dos reportes" on public.reportes_erro for update to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

-- Permissões por coluna: o aluno só escolhe o que faz sentido.
-- Datas, "acertou", status e user_id são preenchidos pelo banco.
revoke all on public.progresso_topicos, public.respostas, public.flashcard_revisoes,
  public.dias_estudo, public.reportes_erro, public.meus_materiais from anon, authenticated;

grant select, delete on public.progresso_topicos to authenticated;
grant insert (topico_id) on public.progresso_topicos to authenticated;

grant select on public.respostas to authenticated;
grant insert (questao_id, alternativa) on public.respostas to authenticated;

grant select on public.flashcard_revisoes to authenticated;
grant insert (flashcard_id, proxima_revisao, intervalo, facilidade) on public.flashcard_revisoes to authenticated;
-- (o "inserir ou atualizar" do site reescreve também o flashcard_id, com o mesmo valor)
grant update (flashcard_id, proxima_revisao, intervalo, facilidade) on public.flashcard_revisoes to authenticated;

grant select on public.dias_estudo to authenticated;
grant insert (minutos) on public.dias_estudo to authenticated;
grant update (minutos) on public.dias_estudo to authenticated;

grant select on public.reportes_erro to authenticated;
grant insert (questao_id, mensagem) on public.reportes_erro to authenticated;
grant update (status) on public.reportes_erro to authenticated;

grant select, delete on public.meus_materiais to authenticated;
grant insert (topico_id, titulo, url, nota) on public.meus_materiais to authenticated;
grant update (titulo, url, nota) on public.meus_materiais to authenticated;

-- ---------------------------------------------------------------------
-- 3) XP — calculado pelo banco (o aluno não consegue inventar pontos)
--    +20 ao concluir um tópico (−20 se desmarcar)
--    +10 no "Estudei hoje" (uma vez por dia)
--    +5  ao acertar uma questão pela primeira vez
--    +1  por flashcard revisado (uma vez por cartão por dia)
-- ---------------------------------------------------------------------

create or replace function public.dar_xp(usuario uuid, pontos integer)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set xp = greatest(0, xp + pontos) where id = usuario;
$$;
revoke execute on function public.dar_xp(uuid, integer) from public, anon, authenticated;

-- Tópico concluído / desmarcado
create or replace function public.xp_topico()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.dar_xp(new.user_id, 20);
    return new;
  else
    perform public.dar_xp(old.user_id, -20);
    return old;
  end if;
end;
$$;
drop trigger if exists xp_topico on public.progresso_topicos;
create trigger xp_topico after insert or delete on public.progresso_topicos
  for each row execute function public.xp_topico();

-- "Estudei hoje": só vale para a data de hoje (não dá para marcar dias passados)
create or replace function public.conferir_dia_estudo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.data <> public.hoje_brasil() then
    raise exception 'Só é possível registrar o estudo de hoje.';
  end if;
  return new;
end;
$$;
drop trigger if exists conferir_dia_estudo on public.dias_estudo;
create trigger conferir_dia_estudo before insert or update on public.dias_estudo
  for each row execute function public.conferir_dia_estudo();

-- +10 XP quando o dia é registrado pela primeira vez
-- (gatilho "after insert" não roda quando o registro já existia)
create or replace function public.xp_dia_estudo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.dar_xp(new.user_id, 10);
  return new;
end;
$$;
drop trigger if exists xp_dia_estudo on public.dias_estudo;
create trigger xp_dia_estudo after insert on public.dias_estudo
  for each row execute function public.xp_dia_estudo();

-- Resposta: o banco confere se acertou e dá XP no primeiro acerto
create or replace function public.corrigir_resposta()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  gabarito text;
begin
  select correta into gabarito from public.questoes where id = new.questao_id;
  if gabarito is null then
    raise exception 'Questão não encontrada.';
  end if;
  new.acertou := (new.alternativa = gabarito);
  if new.acertou and not exists (
    select 1 from public.respostas
    where user_id = new.user_id and questao_id = new.questao_id and acertou
  ) then
    perform public.dar_xp(new.user_id, 5);
  end if;
  return new;
end;
$$;
drop trigger if exists corrigir_resposta on public.respostas;
create trigger corrigir_resposta before insert on public.respostas
  for each row execute function public.corrigir_resposta();

-- Flashcard revisado: guarda a hora da revisão...
create or replace function public.marcar_revisao_flashcard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.revisado_em := now();
  return new;
end;
$$;
drop trigger if exists marcar_revisao_flashcard on public.flashcard_revisoes;
create trigger marcar_revisao_flashcard before update on public.flashcard_revisoes
  for each row execute function public.marcar_revisao_flashcard();

-- ...e dá +1 XP por cartão por dia
create or replace function public.xp_flashcard()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT'
     or (old.revisado_em at time zone 'America/Sao_Paulo')::date < public.hoje_brasil() then
    perform public.dar_xp(new.user_id, 1);
  end if;
  return new;
end;
$$;
drop trigger if exists xp_flashcard on public.flashcard_revisoes;
create trigger xp_flashcard after insert or update on public.flashcard_revisoes
  for each row execute function public.xp_flashcard();

revoke execute on function public.xp_topico() from public, anon, authenticated;
revoke execute on function public.conferir_dia_estudo() from public, anon, authenticated;
revoke execute on function public.xp_dia_estudo() from public, anon, authenticated;
revoke execute on function public.marcar_revisao_flashcard() from public, anon, authenticated;
revoke execute on function public.corrigir_resposta() from public, anon, authenticated;
revoke execute on function public.xp_flashcard() from public, anon, authenticated;
