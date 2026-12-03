# Pétala Concursos (nome provisório)

Plataforma de estudos para concursos, vendida por assinatura.
Feita com Next.js 16 + TypeScript + Tailwind 4, Supabase (login e banco) e Vercel (hospedagem).

> O nome "Pétala Concursos" é provisório. Para trocar, edite `src/lib/marca.ts`.

---

## Onde fica cada coisa

```
plataforma-concursos/
├── supabase/migrations/        → SQL do banco (você cola no Supabase)
│   ├── 0001_perfis.sql         → tabela de perfis + RLS (Fase 1)
│   ├── 0002_conteudo.sql       → concursos, cargos, matérias, tópicos + RLS (Fase 2)
│   ├── 0003_carga_maranhao.sql → carga dos Editais 01 e 02/2026 do Maranhão (Fase 2)
│   ├── 0004_estudo.sql         → aulas, flashcards, questões, progresso e XP + RLS (Fase 3)
│   ├── 0005_exemplo_crase.sql  → tópico de exemplo completo: Crase (Fase 3)
│   └── 0006_admin_ia.sql       → custo da IA, teto mensal e pasta de arquivos (Fase 4)
├── src/
│   ├── proxy.ts                → roda antes de cada página: renova o login e protege rotas
│   ├── lib/
│   │   ├── marca.ts            → nome e descrição do produto
│   │   ├── origem.ts           → descobre o endereço do site (para links de e-mail)
│   │   ├── usuario.ts          → "quem está logado?" + perfil
│   │   ├── admin.ts            → "é admin?" + gasto do mês com IA
│   │   ├── ia.ts               → geração com IA (aula, flashcards, questões, edital) — só servidor
│   │   └── supabase/           → conexões com o Supabase (navegador, servidor, proxy)
│   ├── components/             → peças reutilizáveis (logo, pétalas, botões, anel)
│   └── app/                    → as páginas (cada pasta vira um endereço)
│       ├── globals.css         → cores da marca (modo claro e escuro) e fontes
│       ├── layout.tsx          → moldura geral (fontes, idioma, cor da barra)
│       ├── manifest.ts         → permite "instalar" no celular
│       ├── (publico)/          → início, /termos, /privacidade
│       ├── (auth)/             → /entrar, /cadastro, /esqueci-senha, /redefinir-senha
│       ├── (app)/painel/       → painel: progresso, XP, sequência e cronograma
│       ├── (app)/materias/     → quadro de matérias (estilo Trello)
│       ├── (app)/topico/[id]/  → tópico: aula, flashcards, questões e materiais
│       ├── (app)/acoes.ts      → ações do aluno (concluir, estudei hoje, responder...)
│       ├── admin/              → painel admin: concursos, cargos, matérias, tópicos,
│       │                         gerar com IA, importar edital, reportes e custos
│       ├── primeiro-acesso/    → escolha de concurso, cargo, dias e horas
│       ├── aceitar-termos/     → aceite dos Termos para quem entrou com Google
│       └── auth/confirm, sair  → links de e-mail, volta do Google e botão "Sair"
└── .env.example                → modelo das variáveis de ambiente
```

Pastas com parênteses, como `(auth)`, só organizam: não aparecem no endereço.

---

## Passo a passo (fora do código)

Faça na ordem. Vale a pena usar o computador para os passos 1 a 5.

### 1. GitHub (guardar o código)

1. Crie uma conta grátis em https://github.com.
2. Clique em **New repository** (botão verde).
3. Nome: `plataforma-concursos`. Marque **Private**. **Não** marque "Add a README".
4. Clique em **Create repository** e me diga o nome (`seu-usuario/plataforma-concursos`): eu envio o código para lá.

### 2. Supabase (login e banco de dados)

**Criar o projeto**
1. Crie uma conta em https://supabase.com (pode entrar com o GitHub).
2. **New project** → nome `plataforma-concursos` → crie uma senha forte para o banco e **guarde num gerenciador de senhas** → região **South America (São Paulo)** → **Create**.
3. Espere uns 2 minutos até o projeto ficar pronto.

**Pegar as chaves**
1. Menu da esquerda → ⚙️ **Project Settings** → **Data API**: copie a **Project URL** (algo como `https://abcd.supabase.co`).
2. **Project Settings** → **API Keys**: copie a **Publishable key** (começa com `sb_publishable_`).
   - Essa chave pode aparecer no navegador; quem protege os dados é o RLS.
   - A **Secret key** NUNCA vai no site nem no GitHub. Ela só será usada na Fase 4, no painel da Vercel.

**Criar a tabela de perfis**
1. Menu da esquerda → **SQL Editor** → **New query**.
2. Abra o arquivo `supabase/migrations/0001_perfis.sql`, copie **tudo**, cole e clique em **Run**.
3. Deve aparecer "Success. No rows returned".
4. Confira em **Table Editor**: a tabela `profiles` deve existir, com o selo **RLS enabled**.

**Configurar os endereços do login** (faça de novo depois do passo 4, com o endereço da Vercel)
1. **Authentication** → **URL Configuration**.
2. **Site URL**: por enquanto `http://localhost:3000`. Depois do deploy, troque pelo endereço da Vercel (ex.: `https://plataforma-concursos.vercel.app`).
3. Em **Redirect URLs**, clique em **Add URL** e adicione:
   - `http://localhost:3000/**`
   - `https://SEU-PROJETO.vercel.app/**` (depois do passo 4)
   - `https://*-SEU-USUARIO-VERCEL.vercel.app/**` (opcional: para as versões de teste da Vercel)

**Trocar os modelos de e-mail** (para o link funcionar mesmo se o aluno abrir o e-mail em outro aparelho)
1. **Authentication** → **Emails** (ou **Email Templates**).
2. Aba **Confirm signup**: troque o assunto para `Confirme seu cadastro` e o corpo por:
   ```html
   <h2>Bem-vindo(a)!</h2>
   <p>Toque no botão abaixo para ativar sua conta:</p>
   <p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/painel">Confirmar meu e-mail</a></p>
   ```
3. Aba **Reset password**: assunto `Crie uma nova senha` e corpo:
   ```html
   <h2>Nova senha</h2>
   <p>Recebemos um pedido para trocar sua senha. Toque no link abaixo:</p>
   <p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/redefinir-senha">Criar nova senha</a></p>
   <p>Se não foi você, ignore este e-mail.</p>
   ```
4. Clique em **Save** em cada aba.

> ⚠️ O e-mail grátis do Supabase envia poucas mensagens por hora (bom para testar, não para vender).
> Antes do lançamento vamos ligar o **Resend** (Fase 6).

### 3. Google (botão "Continuar com Google")

1. Acesse https://console.cloud.google.com e entre com sua conta Google.
2. No topo, **Selecionar projeto** → **Novo projeto** → nome `Plataforma Concursos` → **Criar**.
3. Menu → **APIs e serviços** → **Tela de consentimento OAuth** (ou **Google Auth Platform**) → **Começar**:
   - Nome do app: o nome do produto; e-mail de suporte: o seu.
   - Público: **Externo**. Contato: seu e-mail. Aceite e **Criar**.
4. **Clientes** (ou **Credenciais**) → **Criar cliente** (ou **Criar credenciais → ID do cliente OAuth**):
   - Tipo: **Aplicativo da Web**.
   - **URIs de redirecionamento autorizados** → **Adicionar URI**: `https://SEU-ID.supabase.co/auth/v1/callback`
     (o mesmo endereço da Project URL do Supabase + `/auth/v1/callback`).
   - **Criar**. Copie o **ID do cliente** e a **Chave secreta do cliente**.
5. Volte ao Supabase → **Authentication** → **Sign In / Providers** → **Google** → ative, cole o ID e a chave secreta → **Save**.
6. Na Vercel → **Settings → Environment Variables**, crie `NEXT_PUBLIC_GOOGLE_ATIVO` com o valor `sim` e faça **Redeploy**. Só assim o botão do Google aparece no site.
7. Enquanto o app do Google estiver "Em teste", só e-mails cadastrados em **Público → Usuários de teste** conseguem entrar. Adicione o seu. Para lançar, clique em **Publicar app**.

### 4. Vercel (colocar o site no ar)

1. Crie uma conta em https://vercel.com usando **Continue with GitHub**.
2. **Add New… → Project** → escolha o repositório `plataforma-concursos` → **Import**.
3. Abra **Environment Variables** e adicione as duas:

   | Nome | Valor |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | a Project URL do Supabase |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | a Publishable key do Supabase |

4. Clique em **Deploy** e espere (uns 2 minutos).
5. Copie o endereço do site (ex.: `https://plataforma-concursos.vercel.app`) e volte ao Supabase:
   **Authentication → URL Configuration** → troque a **Site URL** por ele e adicione `https://...vercel.app/**` nas **Redirect URLs**.

Daqui em diante, cada envio de código para o GitHub atualiza o site sozinho.

### 5. Tornar sua conta admin

1. Cadastre-se no site com seu e-mail e confirme.
2. No Supabase → **SQL Editor** → **New query** → cole (trocando o e-mail) e **Run**:
   ```sql
   update public.profiles set papel = 'admin'
   where id = (select id from auth.users where email = 'seu-email@exemplo.com');
   ```
   Depois disso, aparece o link **Admin** no topo do site (ou abra `/admin`).

### 6. Anthropic (IA que gera aulas, flashcards e questões) — Fase 4

1. Acesse https://console.anthropic.com e crie uma conta (é separada da conta do claude.ai).
2. **Settings → Billing**: adicione um cartão e compre créditos (US$ 5 já dá para testar bastante).
   Dica: em **Limits**, defina um limite mensal de gasto como segurança extra.
3. **Settings → API Keys → Create Key** → nome `plataforma-vercel` → copie a chave (começa com `sk-ant-`).
   Ela só aparece uma vez. **Nunca** cole essa chave em conversa, código ou GitHub.
4. Na Vercel → seu projeto → **Settings → Environment Variables** → **Add**:
   - Nome: `ANTHROPIC_API_KEY` · Valor: a chave · Ambientes: todos marcados → **Save**.
5. **Deployments** → nos três pontinhos do último deploy → **Redeploy**.
6. No site, abra **Admin → Custos da IA** e ajuste o **teto mensal** (começa em US$ 20).

Modelos usados (dá para trocar criando as variáveis `ANTHROPIC_MODELO_GRANDE` e `ANTHROPIC_MODELO_PEQUENO`):
- aulas, questões e edital: `claude-opus-5-5`
- flashcards (mais barato): `claude-haiku-5-5`

Custo aproximado por tópico completo (aula + 10 flashcards + 10 questões): cerca de US$ 0,20 a 0,50 (estimativa; confira em Admin → Custos da IA).

---

## Rodar no seu computador (opcional)

1. Instale o **Node.js 22 LTS**: https://nodejs.org.
2. Baixe o projeto do GitHub e abra a pasta no terminal.
3. Copie `.env.example` para um novo arquivo `.env.local` e cole as duas chaves do Supabase.
4. Rode:
   ```bash
   npm install
   ```
   ```bash
   npm run dev
   ```
5. Abra http://localhost:3000.

---

## Variáveis de ambiente

| Nome | Fase | Onde pegar | Pode aparecer no navegador? |
|---|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | 1 | Supabase → Project Settings → Data API | Sim |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 1 | Supabase → Project Settings → API Keys | Sim |
| `NEXT_PUBLIC_GOOGLE_ATIVO` | — | escreva `sim` depois de configurar o Google (passo 3) | Sim |
| `ANTHROPIC_API_KEY` | 4 | console.anthropic.com → API Keys | **Não** |
| `ANTHROPIC_MODELO_GRANDE` / `ANTHROPIC_MODELO_PEQUENO` | 4 | nomes dos modelos | Não |
| `SUPABASE_SECRET_KEY` | 5 | Supabase → API Keys → Secret key | **Não** |
| `MERCADOPAGO_ACCESS_TOKEN` | 5 | Mercado Pago Developers → Credenciais | **Não** |
| `MERCADOPAGO_WEBHOOK_SECRET` | 5 | Mercado Pago Developers → Webhooks | **Não** |

Regra: só variáveis que começam com `NEXT_PUBLIC_` chegam ao navegador. Todas as outras ficam só no servidor.
Nunca coloque chaves no código nem no GitHub: só no `.env.local` (seu computador) e no painel da Vercel.
