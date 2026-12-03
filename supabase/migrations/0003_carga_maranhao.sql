-- =====================================================================
-- FASE 2 — Carga inicial: Editais 01/2026 e 02/2026 do Governo do Maranhão (FCC)
-- Cargos de nível médio. Fonte: anexo da especificação (Anexo V dos editais).
-- Como usar: rode DEPOIS do 0002_conteudo.sql, no "SQL Editor" do Supabase.
-- Pode rodar mais de uma vez: o que já existe não é duplicado.
-- Datas de inscrição e link do edital ficam em branco: preencha no painel admin.
-- =====================================================================

begin;

-- 1) Concursos
insert into public.concursos (nome, orgaos, banca, data_prova, status) values ('Governo do Maranhão — Edital 01/2026', 'IMESC e SEAD', 'FCC', '2027-04-04', 'publicado') on conflict (nome) do nothing;
insert into public.concursos (nome, orgaos, banca, data_prova, status) values ('Governo do Maranhão — Edital 02/2026', 'DETRAN, IPREV, AGED e SEMA', 'FCC', '2027-04-11', 'publicado') on conflict (nome) do nothing;

-- 2) Cargos (todos: 20 gerais peso 1, 30 específicas peso 2, nota mínima 6,0)
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'IMESC — Técnico em Pesquisa', 'Ensino médio completo', true, 3, 1631.76, 'manhã', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEAD — Assistente de Administração', 'Curso técnico de nível médio + habilitação', false, 30, 1631.76, 'tarde', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEAD — Técnico em Agrimensura', 'Curso técnico em Agrimensura', false, 8, 1631.76, 'tarde', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEAD — Técnico em Agropecuária', 'Curso técnico em Agropecuária', false, 7, 1631.76, 'tarde', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEAD — Técnico de Enfermagem do Trabalho', 'Técnico em Enfermagem + especialização do Trabalho + registro', false, 10, 1631.76, 'tarde', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEAD — Técnico em Edificações', 'Curso técnico em Edificações', false, 1, 1631.76, 'tarde', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEAD — Técnico em Informática', 'Curso técnico em Informática', false, 10, 1631.76, 'tarde', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEAD — Técnico em Segurança do Trabalho', 'Curso técnico em Segurança do Trabalho', false, 12, 1631.76, 'tarde', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEAD — Técnico em Contabilidade', 'Curso técnico em Contabilidade', false, 13, 1631.76, 'tarde', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 01/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'DETRAN — Assistente de Trânsito', 'Ensino médio completo', true, 55, 2080.24, 'manhã', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 02/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'IPREV — Técnico Previdenciário', 'Ensino médio completo', true, 13, 2507.00, 'manhã', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 02/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'AGED — Auxiliar de Fiscalização Agropecuária', 'Ensino médio completo', true, 37, 2132.33, 'manhã', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 02/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'AGED — Técnico de Fiscalização Agropecuária', 'Curso técnico em Agropecuária ou Agronegócio', false, 50, 3081.68, 'manhã', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 02/2026'
on conflict (concurso_id, nome) do nothing;
insert into public.cargos (concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima)
select id, 'SEMA — Técnico Ambiental', 'Curso técnico em Contabilidade, Química, Saneamento, Agrimensura, Agropecuária ou Laboratório', false, 35, 3160.70, 'manhã', 20, 30, 1, 2, 6 from public.concursos where nome = 'Governo do Maranhão — Edital 02/2026'
on conflict (concurso_id, nome) do nothing;

-- 3) Conhecimentos Gerais (compartilhados entre os cargos)

-- Matéria: Língua Portuguesa
insert into public.materias (nome, tipo, compartilhada) values ('Língua Portuguesa', 'geral', true) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Compreensão e interpretação de textos'),
  (2, 'Relação do texto com o contexto histórico'),
  (3, 'Intertextualidade'),
  (4, 'Denotação, conotação e figuras de linguagem'),
  (5, 'Discurso direto, indireto e indireto livre'),
  (6, 'Ortografia e acentuação'),
  (7, 'Crase'),
  (8, 'Pontuação'),
  (9, 'Formação de palavras, sinonímia e antonímia'),
  (10, 'Pronomes'),
  (11, 'Concordância nominal e verbal'),
  (12, 'Regência nominal e verbal'),
  (13, 'Flexão nominal e verbal'),
  (14, 'Vozes do verbo'),
  (15, 'Tempos e modos'),
  (16, 'Coordenação, subordinação e conectivos'),
  (17, 'Reescrita: frases corretas/incorretas, reorganização e equivalência'),
  (18, 'Redação Oficial')
) as t(ordem, titulo)
where m.nome = 'Língua Portuguesa'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Matemática e Raciocínio Lógico
insert into public.materias (nome, tipo, compartilhada) values ('Matemática e Raciocínio Lógico', 'geral', true) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Raciocínio lógico: relações arbitrárias e deduções'),
  (2, 'Raciocínio verbal, sequencial, espacial e temporal'),
  (3, 'Lógica de argumentação: hipóteses e conclusões válidas'),
  (4, 'Números inteiros e racionais'),
  (5, 'Expressões'),
  (6, 'Múltiplos e divisores'),
  (7, 'Frações e operações'),
  (8, 'Razão, proporção e divisão proporcional'),
  (9, 'Regra de três e porcentagem (acréscimos e descontos)'),
  (10, 'Estatística: média, moda, mediana, desvio, variância'),
  (11, 'Leitura de gráficos e tabelas')
) as t(ordem, titulo)
where m.nome = 'Matemática e Raciocínio Lógico'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Geografia e História do Maranhão
insert into public.materias (nome, tipo, compartilhada) values ('Geografia e História do Maranhão', 'geral', true) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Formação territorial'),
  (2, 'Localização, limites e regionalização do MA'),
  (3, 'Relevo, clima, solos, vegetação e biomas do MA'),
  (4, 'Hidrografia, bacias e litoral maranhense'),
  (5, 'População, migrações, urbanização e rede urbana'),
  (6, 'Economia do MA: agro, extrativismo, indústria, mineração, portos e ferrovias'),
  (7, 'Questões ambientais e desenvolvimento sustentável'),
  (8, 'Povos indígenas, quilombolas e comunidades tradicionais'),
  (9, 'Colonização, França Equinocial e fundação de São Luís'),
  (10, 'Economia colonial, escravidão e ciclo do algodão'),
  (11, 'Independência e Balaiada'),
  (12, 'Primeira República e século XX no MA'),
  (13, 'Cultura: Bumba meu boi, Tambor de Crioula, Tambor de Mina, reggae'),
  (14, 'Literatura, personalidades e patrimônio material e imaterial'),
  (15, 'Maranhão na atualidade')
) as t(ordem, titulo)
where m.nome = 'Geografia e História do Maranhão'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Noções de Informática
insert into public.materias (nome, tipo, compartilhada) values ('Noções de Informática', 'geral', true) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Hardware, software e dispositivos'),
  (2, 'Windows e gerenciamento de arquivos'),
  (3, 'Office e Google Workspace (texto, planilha, apresentação)'),
  (4, 'E-mail e reuniões virtuais (Teams, Zoom, Meet)'),
  (5, 'Internet, intranet, navegadores e busca avançada'),
  (6, 'Nuvem e compartilhamento de arquivos'),
  (7, 'Segurança: vírus, phishing, firewall, MFA e backup'),
  (8, 'IA generativa (Copilot, Gemini) e uso responsável'),
  (9, 'LGPD e governo digital')
) as t(ordem, titulo)
where m.nome = 'Noções de Informática'
on conflict (materia_id, titulo) do nothing;

-- 4) Conhecimentos Específicos (um bloco por cargo)

-- Matéria: Conhecimentos Específicos — IMESC — Técnico em Pesquisa
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — IMESC — Técnico em Pesquisa', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Pesquisa científica e social: conceitos e etapas'),
  (2, 'Tipos de pesquisa, fontes e ética'),
  (3, 'Questionários, formulários e entrevistas'),
  (4, 'Organização, conferência e correção de dados'),
  (5, 'Trabalho de campo'),
  (6, 'População, amostra, variável e dados'),
  (7, 'Frequência, porcentagem, média, mediana e moda'),
  (8, 'Taxas, proporções e índices'),
  (9, 'Tabelas e gráficos'),
  (10, 'Planilhas e editores de texto aplicados à pesquisa'),
  (11, 'Indicadores sociais, demográficos e econômicos'),
  (12, 'Realidade socioeconômica do Maranhão e seus indicadores')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — IMESC — Técnico em Pesquisa'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEAD — Assistente de Administração
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEAD — Assistente de Administração', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Teoria Geral da Administração'),
  (2, 'Desenvolvimento organizacional'),
  (3, 'Planejamento estratégico: 5 P''s e escolas'),
  (4, 'SWOT, cenários, 5 forças, VRIO, BCG, Ansoff'),
  (5, 'Balanced Scorecard e indicadores (KPI)'),
  (6, 'Liderança e inovação na gestão pública'),
  (7, 'Gerenciamento de projetos (PMBOK)'),
  (8, 'ESG, governança e ODS'),
  (9, 'Administração financeira: fluxo de caixa e orçamento'),
  (10, 'LRF (LC 101/2000, arts. 1º a 59)'),
  (11, 'Lei 4.320/1964 (arts. 1º a 70)'),
  (12, 'Materiais, estoques, almoxarifado e compras'),
  (13, 'Lei 14.133/2021 (licitações)'),
  (14, 'Gestão de pessoas: recrutamento, seleção e treinamento'),
  (15, 'Avaliação de desempenho e competências'),
  (16, 'Cultura e clima organizacional'),
  (17, 'Comunicação organizacional'),
  (18, 'Comportamento organizacional, motivação e ética')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEAD — Assistente de Administração'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEAD — Técnico em Agrimensura
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEAD — Técnico em Agrimensura', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Fundamentos, unidades e escalas'),
  (2, 'Azimutes, rumos e coordenadas'),
  (3, 'Levantamentos planimétricos e altimétricos'),
  (4, 'Poligonais e cálculo de áreas'),
  (5, 'Estação total, teodolito, nível e GNSS'),
  (6, 'Georreferenciamento e Sistema Geodésico Brasileiro'),
  (7, 'Cartografia e SIG'),
  (8, 'Regularização fundiária, plantas e memoriais'),
  (9, 'Legislação e normas técnicas')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Agrimensura'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEAD — Técnico em Agropecuária
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEAD — Técnico em Agropecuária', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Sistemas de produção agropecuária'),
  (2, 'Solos: análise, correção e adubação'),
  (3, 'Conservação do solo e da água'),
  (4, 'Culturas, sementes e irrigação'),
  (5, 'Manejo integrado de pragas'),
  (6, 'Produção animal: manejo, nutrição e sanidade'),
  (7, 'Extensão rural e assistência técnica'),
  (8, 'Agroecologia e sustentabilidade'),
  (9, 'Agricultura familiar e políticas públicas'),
  (10, 'Realidade agropecuária do Maranhão')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Agropecuária'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEAD — Técnico de Enfermagem do Trabalho
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEAD — Técnico de Enfermagem do Trabalho', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Ética e legislação da Enfermagem'),
  (2, 'SUS: princípios e HumanizaSUS'),
  (3, 'Vigilância em saúde e imunização (PIO/PNI)'),
  (4, 'Técnicas básicas e processamento de material'),
  (5, 'Farmacologia e cálculo de medicamentos'),
  (6, 'Biossegurança e controle de infecção'),
  (7, 'Urgência, emergência e Suporte Básico de Vida'),
  (8, 'Doenças de notificação compulsória'),
  (9, 'NR-7 (PCMSO) e NR-1 (GRO/PGR)'),
  (10, 'Saúde do trabalhador, ergonomia e toxicologia')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEAD — Técnico de Enfermagem do Trabalho'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEAD — Técnico em Edificações
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEAD — Técnico em Edificações', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Projetos e instalações prediais'),
  (2, 'Leitura de projetos e desenho'),
  (3, 'Canteiro de obras e terraplenagem'),
  (4, 'NRs aplicadas à construção'),
  (5, 'Normas ABNT (NBR 9050 e outras)'),
  (6, 'Topografia básica'),
  (7, 'Mecânica dos solos e fundações'),
  (8, 'Materiais: concreto, argamassas e alvenaria'),
  (9, 'Estruturas metálicas e de madeira'),
  (10, 'Revestimentos, pintura e resíduos')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Edificações'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEAD — Técnico em Informática
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEAD — Técnico em Informática', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Windows e Linux'),
  (2, 'Redes, TCP/IP, DNS e DHCP'),
  (3, 'Segurança da informação e ISO 27001/27002'),
  (4, 'Office 365 e utilitários'),
  (5, 'Suporte técnico, Service Desk e ITIL'),
  (6, 'Banco de dados para suporte'),
  (7, 'Computação em nuvem'),
  (8, 'Hardware e arquitetura'),
  (9, 'Cabeamento estruturado e Wi-Fi'),
  (10, 'LGPD'),
  (11, 'Inglês técnico')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Informática'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEAD — Técnico em Segurança do Trabalho
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEAD — Técnico em Segurança do Trabalho', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Acidentes do trabalho e NBR 14280'),
  (2, 'Previdência: CAT, PPP, LTCAT, NTEP, FAP'),
  (3, 'CLT (arts. 154 a 201) e NRs'),
  (4, 'CIPA e EPIs'),
  (5, 'Ética e atribuições profissionais'),
  (6, 'Gestão integrada: ISO 9000, 14000, 45001, 31000'),
  (7, 'Ergonomia (NR-17)'),
  (8, 'Primeiros socorros'),
  (9, 'Higiene ocupacional, insalubridade e periculosidade'),
  (10, 'Doenças ocupacionais e PCMSO'),
  (11, 'Análise de riscos (APR, HAZOP, árvore de causas)'),
  (12, 'Prevenção e combate a incêndio (NR-23)'),
  (13, 'NR-10, 12, 13, 33 e processos industriais')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Segurança do Trabalho'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEAD — Técnico em Contabilidade
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEAD — Técnico em Contabilidade', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Estrutura conceitual e NBC TG'),
  (2, 'Patrimônio e variações patrimoniais'),
  (3, 'Plano de contas, partidas dobradas e escrituração'),
  (4, 'Avaliação de ativos, passivos e estoques'),
  (5, 'Balanço Patrimonial e DRE'),
  (6, 'DMPL, DFC, DVA e notas explicativas'),
  (7, 'NBC TSP e MCASP'),
  (8, 'PCASP e SIAFI'),
  (9, 'PPA, LDO e LOA'),
  (10, 'Receita e despesa pública'),
  (11, 'Restos a pagar'),
  (12, 'LRF e Lei 4.320/1964'),
  (13, 'Créditos adicionais e execução orçamentária')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Contabilidade'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — DETRAN — Assistente de Trânsito
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — DETRAN — Assistente de Trânsito', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'CF/88: princípios, direitos e garantias fundamentais'),
  (2, 'Direitos sociais e organização do Estado'),
  (3, 'Princípios e organização da Administração Pública'),
  (4, 'Atos e poderes administrativos'),
  (5, 'Agentes públicos'),
  (6, 'Processo administrativo e deveres do servidor'),
  (7, 'LGPD, sigilo e conflito de interesses'),
  (8, 'CTB: Sistema Nacional de Trânsito, CONTRAN e SENATRAN'),
  (9, 'CTB: normas de circulação e conduta'),
  (10, 'Sinalização e classificação das vias'),
  (11, 'Infrações, penalidades e medidas administrativas'),
  (12, 'Processo administrativo de trânsito, notificações e recursos'),
  (13, 'Educação para o trânsito, direção defensiva e segurança viária'),
  (14, 'Mobilidade urbana sustentável e campanhas educativas'),
  (15, 'Atendimento ao público, acessibilidade e prioridades'),
  (16, 'Comunicação, urbanidade e humanização do serviço'),
  (17, 'Gestão de documentos, protocolo e arquivo'),
  (18, 'Redação oficial, relatórios e formulários')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — DETRAN — Assistente de Trânsito'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — IPREV — Técnico Previdenciário
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — IPREV — Técnico Previdenciário', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'CF/88: princípios e direitos fundamentais'),
  (2, 'Direitos sociais, nacionalidade e direitos políticos'),
  (3, 'Organização do Estado e dos Poderes'),
  (4, 'Seguridade social: saúde, previdência e assistência'),
  (5, 'Princípios e organização da Administração Pública'),
  (6, 'Poderes e atos administrativos'),
  (7, 'Servidores públicos e Estatuto do MA (Lei 6.107/1994)'),
  (8, 'Processo administrativo, controle e responsabilidade civil do Estado'),
  (9, 'Improbidade administrativa (Lei 8.429/1992)'),
  (10, 'Licitações e contratos (Lei 14.133/2021)'),
  (11, 'Previdência: RGPS, RPPS e previdência complementar'),
  (12, 'Equilíbrio financeiro e atuarial'),
  (13, 'Previdência dos servidores e militares do MA'),
  (14, 'PPA, LDO e LOA'),
  (15, 'Receita, despesa e execução orçamentária'),
  (16, 'Créditos adicionais, restos a pagar e suprimento de fundos'),
  (17, 'LRF e Lei 4.320/1964'),
  (18, 'Administração financeira e noções de contabilidade'),
  (19, 'Gestão de pessoas: seleção, treinamento e desempenho'),
  (20, 'Motivação, comunicação, ética e assédio moral e sexual'),
  (21, 'Férias, licenças, jornada e qualidade de vida no trabalho')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — IPREV — Técnico Previdenciário'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — AGED — Auxiliar de Fiscalização Agropecuária
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — AGED — Auxiliar de Fiscalização Agropecuária', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Princípios e políticas de gestão ambiental'),
  (2, 'Licenciamento e Avaliação de Impactos Ambientais'),
  (3, 'EIA/RIMA, medidas mitigadoras e compensatórias'),
  (4, 'Fiscalização, monitoramento e audiência pública'),
  (5, 'Princípios e poderes administrativos'),
  (6, 'Serviços públicos: concessão, permissão e autorização'),
  (7, 'Ato administrativo: requisitos, anulação e revogação'),
  (8, 'Organização administrativa: direta e indireta'),
  (9, 'Estatuto dos Servidores do MA (Lei 6.107/1994)'),
  (10, 'Controle da Administração Pública'),
  (11, 'Trânsito animal, GTA e e-GTA (IN MAPA 9/2021)'),
  (12, 'Biossegurança e bem-estar animal'),
  (13, 'Arquivologia: gestão de documentos e arquivamento'),
  (14, 'Defesa sanitária animal: Lei 7.386/1999, Dec. 30.608/2014, Portaria 2.182/2025'),
  (15, 'Defesa sanitária vegetal: Lei 8.182/2004, Dec. 22.806/2006, IN 28/2016')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — AGED — Auxiliar de Fiscalização Agropecuária'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — AGED — Técnico de Fiscalização Agropecuária
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — AGED — Técnico de Fiscalização Agropecuária', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Sistemas de produção e agricultura familiar'),
  (2, 'Produção vegetal: culturas, sementes, pragas'),
  (3, 'Produção animal: manejo, nutrição e sanidade'),
  (4, 'Guia de Trânsito Animal (GTA)'),
  (5, 'Defesa sanitária animal e vegetal'),
  (6, 'Inspeção, fiscalização e biossegurança'),
  (7, 'Extensão rural'),
  (8, 'Agroecologia e sustentabilidade'),
  (9, 'Cooperativismo e políticas de desenvolvimento rural'),
  (10, 'Legislação federal de defesa vegetal'),
  (11, 'Agrotóxicos: Lei 14.785/2023 e correlatas'),
  (12, 'Legislação estadual de defesa vegetal e agrotóxicos'),
  (13, 'Legislação de defesa e inspeção sanitária animal')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — AGED — Técnico de Fiscalização Agropecuária'
on conflict (materia_id, titulo) do nothing;

-- Matéria: Conhecimentos Específicos — SEMA — Técnico Ambiental
insert into public.materias (nome, tipo, compartilhada) values ('Conhecimentos Específicos — SEMA — Técnico Ambiental', 'especifica', false) on conflict (nome) do nothing;
insert into public.topicos (materia_id, ordem, titulo)
select m.id, t.ordem, t.titulo from public.materias m,
(values
  (1, 'Gestão e licenciamento ambiental'),
  (2, 'Ecologia e conservação'),
  (3, 'Recursos hídricos e qualidade da água'),
  (4, 'Saneamento: água, efluentes e drenagem'),
  (5, 'Resíduos sólidos e PNRS'),
  (6, 'Poluição atmosférica e sonora'),
  (7, 'Uso sustentável e energias renováveis'),
  (8, 'AIA, EIA/RIMA e monitoramento'),
  (9, 'Apoio à fiscalização, amostras e georreferenciamento')
) as t(ordem, titulo)
where m.nome = 'Conhecimentos Específicos — SEMA — Técnico Ambiental'
on conflict (materia_id, titulo) do nothing;

-- 5) Ligação cargo ↔ matérias (ordem: gerais, depois específicas)
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'IMESC — Técnico em Pesquisa' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'IMESC — Técnico em Pesquisa' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'IMESC — Técnico em Pesquisa' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'IMESC — Técnico em Pesquisa' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'IMESC — Técnico em Pesquisa' and m.nome = 'Conhecimentos Específicos — IMESC — Técnico em Pesquisa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Assistente de Administração' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Assistente de Administração' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Assistente de Administração' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Assistente de Administração' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Assistente de Administração' and m.nome = 'Conhecimentos Específicos — SEAD — Assistente de Administração'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agrimensura' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agrimensura' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agrimensura' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agrimensura' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agrimensura' and m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Agrimensura'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agropecuária' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agropecuária' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agropecuária' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agropecuária' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Agropecuária' and m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Agropecuária'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico de Enfermagem do Trabalho' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico de Enfermagem do Trabalho' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico de Enfermagem do Trabalho' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico de Enfermagem do Trabalho' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico de Enfermagem do Trabalho' and m.nome = 'Conhecimentos Específicos — SEAD — Técnico de Enfermagem do Trabalho'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Edificações' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Edificações' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Edificações' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Edificações' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Edificações' and m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Edificações'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Informática' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Informática' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Informática' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Informática' and m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Segurança do Trabalho' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Segurança do Trabalho' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Segurança do Trabalho' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Segurança do Trabalho' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Segurança do Trabalho' and m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Segurança do Trabalho'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Contabilidade' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Contabilidade' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Contabilidade' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Contabilidade' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 01/2026' and c.nome = 'SEAD — Técnico em Contabilidade' and m.nome = 'Conhecimentos Específicos — SEAD — Técnico em Contabilidade'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'DETRAN — Assistente de Trânsito' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'DETRAN — Assistente de Trânsito' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'DETRAN — Assistente de Trânsito' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'DETRAN — Assistente de Trânsito' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'DETRAN — Assistente de Trânsito' and m.nome = 'Conhecimentos Específicos — DETRAN — Assistente de Trânsito'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'IPREV — Técnico Previdenciário' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'IPREV — Técnico Previdenciário' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'IPREV — Técnico Previdenciário' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'IPREV — Técnico Previdenciário' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'IPREV — Técnico Previdenciário' and m.nome = 'Conhecimentos Específicos — IPREV — Técnico Previdenciário'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Auxiliar de Fiscalização Agropecuária' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Auxiliar de Fiscalização Agropecuária' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Auxiliar de Fiscalização Agropecuária' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Auxiliar de Fiscalização Agropecuária' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Auxiliar de Fiscalização Agropecuária' and m.nome = 'Conhecimentos Específicos — AGED — Auxiliar de Fiscalização Agropecuária'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Técnico de Fiscalização Agropecuária' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Técnico de Fiscalização Agropecuária' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Técnico de Fiscalização Agropecuária' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Técnico de Fiscalização Agropecuária' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'AGED — Técnico de Fiscalização Agropecuária' and m.nome = 'Conhecimentos Específicos — AGED — Técnico de Fiscalização Agropecuária'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 1 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'SEMA — Técnico Ambiental' and m.nome = 'Língua Portuguesa'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 2 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'SEMA — Técnico Ambiental' and m.nome = 'Matemática e Raciocínio Lógico'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 3 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'SEMA — Técnico Ambiental' and m.nome = 'Geografia e História do Maranhão'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 4 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'SEMA — Técnico Ambiental' and m.nome = 'Noções de Informática'
on conflict (cargo_id, materia_id) do nothing;
insert into public.cargo_materias (cargo_id, materia_id, ordem)
select c.id, m.id, 5 from public.cargos c join public.concursos k on k.id = c.concurso_id, public.materias m
where k.nome = 'Governo do Maranhão — Edital 02/2026' and c.nome = 'SEMA — Técnico Ambiental' and m.nome = 'Conhecimentos Específicos — SEMA — Técnico Ambiental'
on conflict (cargo_id, materia_id) do nothing;

commit;
