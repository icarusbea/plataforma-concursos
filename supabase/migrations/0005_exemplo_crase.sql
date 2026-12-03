-- =====================================================================
-- FASE 3 — EXEMPLO para testar a tela do tópico
-- Tópico: Língua Portuguesa > Crase (aula, 6 flashcards e 3 questões inéditas).
-- Conteúdo escrito à mão como exemplo. Pode manter, editar ou apagar
-- pelo painel admin (Fase 4).
-- Como usar: rode DEPOIS do 0004, no "SQL Editor" do Supabase.
-- Pode rodar mais de uma vez: nada é duplicado.
-- =====================================================================

begin;

-- Aula
insert into public.aulas (topico_id, texto, status, gerado_por_ia, revisado_em)
select t.id, $aula$
## O que é crase

**Crase** é o encontro de dois "aa": a **preposição** "a" com o **artigo** feminino "a(s)" — ou com o "a" do início de *aquele(s), aquela(s), aquilo*. Esse encontro é marcado com o **acento grave**: **à**.

> Fui **a** (preposição) + **a** (artigo) escola → Fui **à** escola.

## A regra prática

Troque a palavra feminina por uma **masculina**. Se aparecer **"ao"**, há crase.

- Fui **à** praia → Fui **ao** clube. ✅ crase
- Comprei **a** blusa → Comprei **o** casaco. ❌ sem crase (não há preposição)

Para nomes de lugar, use o **"volto de / volto da"**:

- Vou **à** Bahia → volto **da** Bahia. ✅
- Vou **a** São Luís → volto **de** São Luís. ❌

## Quando a crase é obrigatória

- **Horas exatas:** às 8h, das 14h às 18h.
- **Locuções femininas:** às vezes, à noite, à tarde, à medida que, à custa de, à procura de.
- **"À moda de"**, mesmo subentendido: bife à milanesa, arroz à grega.
- **Aquele, aquela, aquilo** depois de palavra que pede "a": Refiro-me **àquela** proposta.

## Quando a crase é proibida

- Antes de **palavra masculina**: andar a cavalo, comprar a prazo.
- Antes de **verbo**: começou a chover.
- Antes de **pronomes pessoais** e da maioria dos **pronomes de tratamento**: entreguei a ela; a Vossa Senhoria.
- Antes de **"uma"** (artigo indefinido): chegou a uma conclusão.
- Entre **palavras repetidas**: cara a cara, gota a gota, frente a frente.
- **"a" no singular antes de palavra no plural**: falou a pessoas estranhas.

## Quando a crase é facultativa (pode ou não)

- Antes de **pronome possessivo feminino no singular**: entreguei à/a minha mãe.
- Antes de **nome próprio feminino de pessoa**: enviei o convite à/a Maria.
- Depois de **"até"**: fomos até à/a praia.

## Como a FCC cobra

A banca costuma pedir a frase em que o acento grave está **correto** (ou **incorreto**), misturando casos obrigatórios e proibidos. Também aparece em questões de **reescrita**: trocar uma palavra masculina por feminina e ver se o "a" vira "à".

## Pegadinhas

- **"A distância"** só leva crase se a distância for definida: *à distância de 100 metros*; *ensino a distância*.
- **"Casa"** (no sentido de lar) sem complemento não leva crase: *voltei a casa cedo*. Com complemento, leva: *voltei à casa dos meus pais*.
- **"Terra"** (oposto a bordo) não leva crase: *os marinheiros desceram a terra*.

## Resumo

1. Crase = preposição "a" + artigo "a".
2. Troque por masculino: apareceu "ao"? Use **à**.
3. Nunca antes de masculino, verbo, "uma", pronome pessoal e palavras repetidas.
4. Sempre com horas e locuções femininas.
5. Facultativa com possessivo feminino, nome de mulher e depois de "até".
$aula$, 'publicado', false, now()
from public.topicos t join public.materias m on m.id = t.materia_id
where m.nome = 'Língua Portuguesa' and t.titulo = 'Crase'
on conflict (topico_id) do nothing;

-- Flashcards
insert into public.flashcards (topico_id, frente, verso, status)
select t.id, f.frente, f.verso, 'publicado'
from public.topicos t join public.materias m on m.id = t.materia_id,
(values
  ('O que é crase?', 'É a fusão da preposição "a" com o artigo feminino "a(s)" ou com o "a" inicial de aquele(s), aquela(s), aquilo. Marca-se com o acento grave: à.'),
  ('Qual é a regra prática para saber se há crase?', 'Troque a palavra feminina por uma masculina. Se aparecer "ao", há crase. Ex.: "Fui à praia" → "Fui ao clube".'),
  ('Usa-se crase antes de verbo?', 'Não. Ex.: "Começou a chover", "Estou disposto a ajudar".'),
  ('"Vou a São Luís" ou "Vou à São Luís"?', '"Vou a São Luís", porque se diz "volto DE São Luís". Já "vou à Bahia", porque se diz "volto DA Bahia".'),
  ('Crase antes de pronome possessivo feminino singular é...', 'Facultativa. "Entreguei à minha mãe" e "Entreguei a minha mãe" estão corretas.'),
  ('Na indicação de horas, a crase é...', 'Obrigatória: "às 8h", "das 14h às 18h", "à uma hora".')
) as f(frente, verso)
where m.nome = 'Língua Portuguesa' and t.titulo = 'Crase'
  and not exists (select 1 from public.flashcards x where x.topico_id = t.id and x.frente = f.frente);

-- Questões (inéditas, no estilo FCC)
insert into public.questoes (topico_id, enunciado, alternativas, correta, explicacao, banca_estilo, status)
select t.id, q.enunciado, q.alternativas::jsonb, q.correta, q.explicacao, 'FCC', 'publicado'
from public.topicos t join public.materias m on m.id = t.materia_id,
(values
  (
    'O sinal indicativo de crase está empregado corretamente em:',
    '["Após muita discussão, os servidores chegaram à uma conclusão.", "O relatório foi entregue à Vossa Senhoria ontem.", "A reunião começou às 14 horas e terminou às 16 horas.", "Os dois técnicos ficaram frente à frente durante a vistoria.", "O candidato começou à estudar com seis meses de antecedência."]',
    'C',
    'Na indicação de horas exatas a crase é obrigatória: "às 14 horas", "às 16 horas". Nas demais há erro: não se usa crase antes do artigo indefinido "uma" (A), da maioria dos pronomes de tratamento (B), entre palavras repetidas (D) nem antes de verbo (E).'
  ),
  (
    'Está correta, quanto ao emprego do acento grave, a frase:',
    '["Na próxima semana, a equipe irá à São Luís para o treinamento.", "O diretor referiu-se àquela proposta durante a reunião.", "O documento foi entregue à ele pela manhã.", "A secretária ficou cara à cara com o novo chefe.", "Os servidores compraram os equipamentos à prazo."]',
    'B',
    '"Referir-se" exige a preposição "a", que se funde com o "a" de "aquela": "àquela". Nas demais: "volto de São Luís", logo "vou a São Luís" (A); não há crase antes de pronome pessoal (C), entre palavras repetidas (D) nem antes de palavra masculina como "prazo" (E).'
  ),
  (
    'O acento grave é FACULTATIVO em:',
    '["Enviei o convite à minha prima.", "Os fiscais chegaram às 9 horas.", "Ele costuma sair à noite.", "Assistimos à peça no teatro municipal.", "Refiro-me àquela situação."]',
    'A',
    'Antes de pronome possessivo feminino no singular, o artigo é opcional, por isso a crase é facultativa: "à minha prima" ou "a minha prima". Nas outras, a crase é obrigatória: horas (B), locução feminina (C), verbo "assistir" no sentido de ver, que exige "a", diante de palavra feminina com artigo (D) e "àquela" (E).'
  )
) as q(enunciado, alternativas, correta, explicacao)
where m.nome = 'Língua Portuguesa' and t.titulo = 'Crase'
  and not exists (select 1 from public.questoes x where x.topico_id = t.id and x.enunciado = q.enunciado);

commit;
