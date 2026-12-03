-- =====================================================================
-- FASE 4 — Admin + IA: registro de custo da IA, configurações e
-- armazenamento de arquivos (PDFs, vídeos e imagens dos materiais).
-- Como usar: cole TODO este arquivo no "SQL Editor" do Supabase e clique em "Run".
-- Rode DEPOIS do 0005. Pode rodar mais de uma vez.
-- =====================================================================

-- 1) Cada chamada à IA fica registrada aqui, com tokens e custo estimado (em dólar)
create table if not exists public.uso_ia (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  user_id uuid default auth.uid() references auth.users (id) on delete set null,
  topico_id uuid references public.topicos (id) on delete set null,
  tipo text not null, -- aula, flashcards, questoes, edital
  modelo text not null,
  tokens_entrada integer not null default 0,
  tokens_saida integer not null default 0,
  custo_usd numeric(10, 5) not null default 0,
  sucesso boolean not null default true,
  erro text
);
create index if not exists uso_ia_data_idx on public.uso_ia (criado_em);

-- 2) Configurações gerais da plataforma (ex.: teto mensal de gasto com IA)
create table if not exists public.configuracoes (
  chave text primary key,
  valor text not null
);
insert into public.configuracoes (chave, valor) values ('teto_ia_usd', '20')
on conflict (chave) do nothing;

-- Só a admin vê e mexe nas duas tabelas
alter table public.uso_ia enable row level security;
alter table public.configuracoes enable row level security;

drop policy if exists "admin" on public.uso_ia;
create policy "admin" on public.uso_ia for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));
drop policy if exists "admin" on public.configuracoes;
create policy "admin" on public.configuracoes for all to authenticated
  using ((select public.e_admin())) with check ((select public.e_admin()));

revoke all on public.uso_ia, public.configuracoes from anon;
grant select, insert on public.uso_ia to authenticated;
grant select, insert, update on public.configuracoes to authenticated;

-- 3) Armazenamento: pasta (bucket) "materiais", privada.
--    Assinantes baixam por link temporário; só a admin envia e apaga.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'materiais', 'materiais', false, 52428800, -- até 50 MB por arquivo
  array['application/pdf', 'video/mp4', 'video/webm', 'image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

drop policy if exists "assinantes leem materiais" on storage.objects;
create policy "assinantes leem materiais" on storage.objects for select to authenticated
  using (bucket_id = 'materiais' and ((select public.tem_acesso()) or (select public.e_admin())));

drop policy if exists "admin envia materiais" on storage.objects;
create policy "admin envia materiais" on storage.objects for insert to authenticated
  with check (bucket_id = 'materiais' and (select public.e_admin()));

drop policy if exists "admin altera materiais" on storage.objects;
create policy "admin altera materiais" on storage.objects for update to authenticated
  using (bucket_id = 'materiais' and (select public.e_admin()));

drop policy if exists "admin apaga materiais" on storage.objects;
create policy "admin apaga materiais" on storage.objects for delete to authenticated
  using (bucket_id = 'materiais' and (select public.e_admin()));
