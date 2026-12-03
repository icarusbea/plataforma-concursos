import "server-only";

// GERAÇÃO DE CONTEÚDO COM IA (Claude, da Anthropic)
// Este arquivo só roda no servidor: a chave ANTHROPIC_API_KEY nunca vai para o navegador.
// Os nomes dos modelos vêm das variáveis de ambiente, para trocar sem mexer no código.

import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

// Modelo maior (aulas, questões, edital) e modelo menor e mais barato (flashcards)
export const MODELO_GRANDE = process.env.ANTHROPIC_MODELO_GRANDE || "claude-opus-5-5";
export const MODELO_PEQUENO = process.env.ANTHROPIC_MODELO_PEQUENO || "claude-haiku-5-5";

// Preço em dólar por 1 milhão de tokens (entrada, saída). Usado só para ESTIMAR o custo.
// Confira os preços atuais em https://www.anthropic.com/pricing e ajuste se mudarem.
const PRECOS: Record<string, { entrada: number; saida: number }> = {
  "claude-opus-5-5": { entrada: 4, saida: 20 },
  "claude-opus-5": { entrada: 5, saida: 25 },
  "claude-opus-4-8": { entrada: 5, saida: 25 },
  "claude-sonnet-5-5": { entrada: 2, saida: 10 },
  "claude-sonnet-5": { entrada: 2, saida: 10 },
  "claude-haiku-5-5": { entrada: 0.1, saida: 0.5 },
};

export function custoEstimado(modelo: string, tokensEntrada: number, tokensSaida: number) {
  // Modelo desconhecido: usa o preço mais alto da tabela (melhor errar para mais)
  const preco = PRECOS[modelo] ?? { entrada: 5, saida: 25 };
  return (tokensEntrada * preco.entrada + tokensSaida * preco.saida) / 1_000_000;
}

export function iaConfigurada() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

// ---------------------------------------------------------------------
// Formatos que a IA deve devolver (validados com Zod antes de salvar)
// ---------------------------------------------------------------------

export const EsquemaAula = z.object({
  aula_markdown: z.string().describe("A aula completa em Markdown, de 600 a 900 palavras."),
});

export const EsquemaFlashcards = z.object({
  flashcards: z
    .array(z.object({ frente: z.string(), verso: z.string() }))
    .describe("Exatamente 10 flashcards."),
});

export const EsquemaQuestoes = z.object({
  questoes: z
    .array(
      z.object({
        enunciado: z.string(),
        alternativas: z.array(z.string()).describe("Exatamente 5 alternativas, na ordem A, B, C, D, E, sem a letra no início."),
        correta: z.enum(["A", "B", "C", "D", "E"]),
        explicacao: z.string().describe("Gabarito comentado: por que a correta está certa e por que as outras estão erradas."),
      }),
    )
    .describe("Exatamente 10 questões."),
});

export const EsquemaEdital = z.object({
  materias: z.array(
    z.object({
      nome: z.string(),
      tipo: z.enum(["geral", "especifica"]),
      topicos: z.array(z.string()),
    }),
  ),
});

// Regras extras conferidas depois (quantidades e tamanhos)
const contarPalavras = (t: string) => t.trim().split(/\s+/).length;
const CONFERENCIA = {
  aula: (d: z.infer<typeof EsquemaAula>) => {
    const n = contarPalavras(d.aula_markdown);
    return n >= 450 && n <= 1200 ? null : `a aula veio com ${n} palavras`;
  },
  flashcards: (d: z.infer<typeof EsquemaFlashcards>) =>
    d.flashcards.length >= 8 ? null : `vieram só ${d.flashcards.length} flashcards`,
  questoes: (d: z.infer<typeof EsquemaQuestoes>) => {
    if (d.questoes.length < 8) return `vieram só ${d.questoes.length} questões`;
    const ruim = d.questoes.find((q) => q.alternativas.length !== 5);
    return ruim ? "uma questão veio sem 5 alternativas" : null;
  },
  edital: (d: z.infer<typeof EsquemaEdital>) =>
    d.materias.length > 0 && d.materias.every((m) => m.topicos.length > 0) ? null : "a divisão veio vazia",
};

// ---------------------------------------------------------------------
// Instruções para a IA (em português)
// ---------------------------------------------------------------------

const SISTEMA = `Você é professor(a) especialista em concursos públicos de nível médio no Brasil e escreve material de estudo para uma plataforma por assinatura.

Regras que você sempre segue:
- Escreva em português do Brasil, claro, direto e motivador, sem infantilizar.
- Precisão acima de tudo. Em leis e normas, só cite número de artigo, inciso ou lei quando tiver certeza. Se não tiver certeza do número exato, explique o conteúdo sem citar o número.
- Não invente jurisprudência, datas ou estatísticas.
- Questões são sempre INÉDITAS, no estilo da banca indicada. Nunca copie questões de provas anteriores nem de outros sites.
- Use o nome da banca só como referência de estilo ("estilo FCC"), sem sugerir parceria.`;

export type ContextoTopico = {
  topico: string;
  materia: string;
  banca: string; // ex.: "FCC"
  cargos: string[]; // cargos em que o tópico cai
};

function descreverContexto(c: ContextoTopico) {
  return `Tópico: ${c.topico}
Matéria: ${c.materia}
Banca (estilo): ${c.banca}
Cargos (nível médio): ${c.cargos.slice(0, 6).join("; ") || "nível médio"}`;
}

const PEDIDOS = {
  aula: (c: ContextoTopico) => `${descreverContexto(c)}

Escreva uma AULA EM TEXTO sobre este tópico, com 600 a 900 palavras, em Markdown.
Use estas seções com títulos "##", nesta ordem:
## Conceitos
## O que diz a lei (ou "O que diz a norma"; se o tópico não tiver base legal, troque por "Na prática")
## Como a ${c.banca} cobra
## Pegadinhas
## Resumo (5 a 7 itens curtos em lista)
Use **negrito** nos termos-chave e exemplos curtos. Não use tabelas nem HTML.`,

  flashcards: (c: ContextoTopico) => `${descreverContexto(c)}

Crie exatamente 10 FLASHCARDS para revisão deste tópico.
Frente: uma pergunta curta e objetiva. Verso: resposta em 1 a 3 frases, com exemplo quando ajudar.
Cubra os pontos mais cobrados e as pegadinhas comuns.`,

  questoes: (c: ContextoTopico) => `${descreverContexto(c)}

Crie exatamente 10 QUESTÕES INÉDITAS de múltipla escolha no estilo da ${c.banca}, nível médio.
- 5 alternativas cada (A a E), só uma correta. Não escreva a letra no texto da alternativa.
- Varie a letra correta entre as questões.
- Varie o formato: "Está correto o que se afirma em", "Assinale a alternativa correta", interpretação de situações práticas etc.
- Na explicação, diga por que a correta está certa e por que cada uma das outras está errada.`,

  edital: (texto: string) => `Abaixo está o CONTEÚDO PROGRAMÁTICO de um edital de concurso (nível médio).
Divida em MATÉRIAS e TÓPICOS DE ESTUDO.
- "tipo": "geral" para Conhecimentos Gerais/Básicos, "especifica" para Conhecimentos Específicos.
- Cada tópico deve ser um bloco que dá para estudar em cerca de 1h30. Junte itens muito pequenos e relacionados; separe itens muito grandes.
- Mantenha a ordem do edital e os termos usados nele. Não invente conteúdo que não está no texto.

<conteudo_programatico>
${texto}
</conteudo_programatico>`,
};

// ---------------------------------------------------------------------
// Chamada à IA
// ---------------------------------------------------------------------

export type ResultadoIA<T> =
  | { ok: true; dados: T; modelo: string; tokensEntrada: number; tokensSaida: number; custo: number }
  | { ok: false; erro: string; modelo: string; tokensEntrada: number; tokensSaida: number; custo: number };

// Chama o Claude pedindo JSON no formato do esquema. Se vier inválido,
// tenta de novo UMA vez; se falhar de novo, devolve a falha.
async function gerarJSON<T>(opcoes: {
  modelo: string;
  esquema: z.ZodType<T>;
  pedido: string;
  pdfBase64?: string; // edital em PDF (opcional)
  esforco: "low" | "medium" | "high";
  conferir: (dados: T) => string | null;
}): Promise<ResultadoIA<T>> {
  const cliente = new Anthropic(); // lê ANTHROPIC_API_KEY do ambiente
  let tokensEntrada = 0;
  let tokensSaida = 0;
  let custo = 0;
  let modeloUsado = opcoes.modelo;
  let ultimoErro = "";

  for (let tentativa = 1; tentativa <= 2; tentativa++) {
    try {
      const stream = cliente.beta.messages.stream({
        model: opcoes.modelo,
        max_tokens: 32000,
        system: SISTEMA,
        messages: [
          {
            role: "user",
            content: opcoes.pdfBase64
              ? [
                  { type: "document", source: { type: "base64", media_type: "application/pdf", data: opcoes.pdfBase64 } },
                  { type: "text", text: opcoes.pedido },
                ]
              : opcoes.pedido,
          },
        ],
        output_config: { effort: opcoes.esforco, format: betaZodOutputFormat(opcoes.esquema) },
        // Se o modelo recusar por engano, o próprio servidor da Anthropic tenta outro modelo
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });
      const resposta = await stream.finalMessage();

      // O modelo que de fato respondeu (pode ser o substituto)
      modeloUsado = resposta.model;
      tokensEntrada += resposta.usage.input_tokens;
      tokensSaida += resposta.usage.output_tokens;
      custo += custoEstimado(resposta.model, resposta.usage.input_tokens, resposta.usage.output_tokens);

      if (resposta.stop_reason === "refusal") {
        ultimoErro = "a IA recusou o pedido";
        continue;
      }
      if (resposta.stop_reason === "max_tokens") {
        ultimoErro = "a resposta ficou longa demais e foi cortada";
        continue;
      }
      const dados = resposta.parsed_output;
      if (!dados) {
        ultimoErro = "a resposta veio fora do formato";
        continue;
      }
      const problema = opcoes.conferir(dados as T);
      if (problema) {
        ultimoErro = problema;
        continue;
      }
      return { ok: true, dados: dados as T, modelo: modeloUsado, tokensEntrada, tokensSaida, custo };
    } catch (erro) {
      if (erro instanceof Anthropic.AuthenticationError) {
        ultimoErro = "chave da Anthropic inválida (confira ANTHROPIC_API_KEY na Vercel)";
        break;
      } else if (erro instanceof Anthropic.RateLimitError) {
        ultimoErro = "limite de uso da Anthropic atingido; tente em alguns minutos";
      } else if (erro instanceof Anthropic.APIError) {
        ultimoErro = `erro da Anthropic (${erro.status}): ${erro.message}`;
      } else {
        ultimoErro = erro instanceof Error ? erro.message : "erro desconhecido";
      }
    }
  }

  return { ok: false, erro: ultimoErro, modelo: modeloUsado, tokensEntrada, tokensSaida, custo };
}

export function gerarAula(c: ContextoTopico) {
  return gerarJSON({
    modelo: MODELO_GRANDE,
    esquema: EsquemaAula,
    pedido: PEDIDOS.aula(c),
    esforco: "medium",
    conferir: CONFERENCIA.aula,
  });
}

export function gerarFlashcards(c: ContextoTopico) {
  return gerarJSON({
    modelo: MODELO_PEQUENO,
    esquema: EsquemaFlashcards,
    pedido: PEDIDOS.flashcards(c),
    esforco: "medium",
    conferir: CONFERENCIA.flashcards,
  });
}

export function gerarQuestoes(c: ContextoTopico) {
  return gerarJSON({
    modelo: MODELO_GRANDE,
    esquema: EsquemaQuestoes,
    pedido: PEDIDOS.questoes(c),
    esforco: "high",
    conferir: CONFERENCIA.questoes,
  });
}

// texto colado e/ou PDF do edital
export function dividirEdital(texto: string, pdfBase64?: string) {
  return gerarJSON({
    modelo: MODELO_GRANDE,
    esquema: EsquemaEdital,
    pedido: PEDIDOS.edital(texto || "(o conteúdo programático está no PDF anexo; ignore as outras partes do edital)"),
    pdfBase64,
    esforco: "high",
    conferir: CONFERENCIA.edital,
  });
}
