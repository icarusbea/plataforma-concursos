"use server";

// AÇÕES DO CONTEÚDO DE UM TÓPICO: gerar com IA, editar, mudar status e materiais.

import { revalidatePath } from "next/cache";
import { exigirAdmin, gastoDoMes, dolar, texto, type EstadoAcao } from "@/lib/admin";
import { gerarAula, gerarFlashcards, gerarQuestoes, iaConfigurada, type ResultadoIA } from "@/lib/ia";

const STATUS = ["rascunho", "revisado", "publicado"];
const LETRAS = ["A", "B", "C", "D", "E"];

function atualizar(topicoId: string) {
  revalidatePath(`/admin/topicos/${topicoId}`);
  revalidatePath(`/topico/${topicoId}`);
}

function lerStatus(formData: FormData) {
  const s = texto(formData, "status");
  return STATUS.includes(s) ? s : "rascunho";
}

// ---------------------------------------------------------------------
// GERAR COM IA
// ---------------------------------------------------------------------

type InfoTopico = {
  titulo: string;
  materias: { nome: string; cargo_materias: { cargos: { nome: string; concursos: { banca: string } } }[] };
};

export async function gerarConteudo(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const topicoId = texto(formData, "topico_id");
  const partes = formData.getAll("partes").map(String);
  if (!partes.length) return { ok: false, mensagem: "Marque o que quer gerar." };
  if (!iaConfigurada()) {
    return { ok: false, mensagem: "Falta a chave da IA: crie ANTHROPIC_API_KEY na Vercel (veja o README)." };
  }

  // Teto mensal de gasto
  const { gasto, teto, estourou } = await gastoDoMes(supabase);
  if (estourou) {
    return { ok: false, mensagem: `Teto do mês atingido (${dolar(gasto)} de ${dolar(teto)}). Aumente em Custos.` };
  }

  // Monta o contexto: tópico, matéria, cargos e banca
  const { data: info } = await supabase
    .from("topicos")
    .select("titulo, materias(nome, cargo_materias(cargos(nome, concursos(banca))))")
    .eq("id", topicoId)
    .single<InfoTopico>();
  if (!info) return { ok: false, mensagem: "Tópico não encontrado." };
  const cargos = info.materias.cargo_materias.map((cm) => cm.cargos);
  const banca = cargos.map((c) => c.concursos?.banca).find(Boolean) || "FCC";
  const contexto = {
    topico: info.titulo,
    materia: info.materias.nome,
    banca,
    cargos: [...new Set(cargos.map((c) => c.nome))],
  };

  // As três gerações rodam ao mesmo tempo
  const [aula, flashcards, questoes] = await Promise.all([
    partes.includes("aula") ? gerarAula(contexto) : null,
    partes.includes("flashcards") ? gerarFlashcards(contexto) : null,
    partes.includes("questoes") ? gerarQuestoes(contexto) : null,
  ]);

  const relatorio: string[] = [];
  let custoTotal = 0;

  // Registra o custo de cada chamada (dando certo ou não)
  async function registrar(tipo: string, r: ResultadoIA<unknown>) {
    custoTotal += r.custo;
    await supabase.from("uso_ia").insert({
      topico_id: topicoId,
      tipo,
      modelo: r.modelo,
      tokens_entrada: r.tokensEntrada,
      tokens_saida: r.tokensSaida,
      custo_usd: r.custo,
      sucesso: r.ok,
      erro: r.ok ? null : r.erro,
    });
  }

  if (aula) {
    await registrar("aula", aula);
    if (!aula.ok) relatorio.push(`Aula: falhou (${aula.erro})`);
    else {
      const { data: atual } = await supabase.from("aulas").select("status").eq("topico_id", topicoId).maybeSingle();
      if (atual && atual.status !== "rascunho") {
        relatorio.push("Aula: a atual já está revisada/publicada e foi mantida");
      } else {
        const { error } = await supabase.from("aulas").upsert(
          { topico_id: topicoId, texto: aula.dados.aula_markdown, status: "rascunho", gerado_por_ia: true, revisado_em: null },
          { onConflict: "topico_id" },
        );
        relatorio.push(error ? `Aula: erro ao salvar (${error.message})` : "Aula ✓");
      }
    }
  }

  if (flashcards) {
    await registrar("flashcards", flashcards);
    if (!flashcards.ok) relatorio.push(`Flashcards: falhou (${flashcards.erro})`);
    else {
      await supabase.from("flashcards").delete().eq("topico_id", topicoId).eq("status", "rascunho");
      const { error } = await supabase.from("flashcards").insert(
        flashcards.dados.flashcards.map((f) => ({ topico_id: topicoId, frente: f.frente, verso: f.verso, status: "rascunho" })),
      );
      relatorio.push(error ? `Flashcards: erro ao salvar (${error.message})` : `${flashcards.dados.flashcards.length} flashcards ✓`);
    }
  }

  if (questoes) {
    await registrar("questoes", questoes);
    if (!questoes.ok) relatorio.push(`Questões: falhou (${questoes.erro})`);
    else {
      await supabase.from("questoes").delete().eq("topico_id", topicoId).eq("status", "rascunho");
      const { error } = await supabase.from("questoes").insert(
        questoes.dados.questoes.map((q) => ({
          topico_id: topicoId,
          enunciado: q.enunciado,
          alternativas: q.alternativas.map((a) => a.replace(/^\s*\(?[A-E][).:-]\s+/, "")),
          correta: q.correta,
          explicacao: q.explicacao,
          banca_estilo: banca,
          status: "rascunho",
        })),
      );
      relatorio.push(error ? `Questões: erro ao salvar (${error.message})` : `${questoes.dados.questoes.length} questões ✓`);
    }
  }

  atualizar(topicoId);
  const tudoCerto = relatorio.every((r) => r.includes("✓") || r.includes("mantida"));
  return {
    ok: tudoCerto,
    mensagem: `${relatorio.join(" · ")} · Custo: ${dolar(custoTotal)}. Revise antes de publicar.`,
  };
}

// ---------------------------------------------------------------------
// EDITAR À MÃO
// ---------------------------------------------------------------------

export async function salvarAula(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const topicoId = texto(formData, "topico_id");
  const status = lerStatus(formData);
  const { error } = await supabase.from("aulas").upsert(
    {
      topico_id: topicoId,
      texto: texto(formData, "texto"),
      status,
      revisado_em: status === "rascunho" ? null : new Date().toISOString(),
    },
    { onConflict: "topico_id" },
  );
  atualizar(topicoId);
  return error ? { ok: false, mensagem: error.message } : { ok: true, mensagem: "Aula salva!" };
}

export async function salvarFlashcard(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const topicoId = texto(formData, "topico_id");
  const id = texto(formData, "id");
  const dados = { frente: texto(formData, "frente"), verso: texto(formData, "verso"), status: lerStatus(formData) };
  if (!dados.frente || !dados.verso) return { ok: false, mensagem: "Preencha a frente e o verso." };

  const { error } = id
    ? await supabase.from("flashcards").update(dados).eq("id", id)
    : await supabase.from("flashcards").insert({ ...dados, topico_id: topicoId });
  atualizar(topicoId);
  return error ? { ok: false, mensagem: error.message } : { ok: true, mensagem: id ? "Salvo!" : "Flashcard criado!" };
}

export async function salvarQuestao(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const topicoId = texto(formData, "topico_id");
  const id = texto(formData, "id");
  const alternativas = LETRAS.map((l) => texto(formData, `alt_${l}`));
  const correta = texto(formData, "correta");
  const dados = {
    enunciado: texto(formData, "enunciado"),
    alternativas,
    correta,
    explicacao: texto(formData, "explicacao"),
    status: lerStatus(formData),
  };
  if (!dados.enunciado || alternativas.some((a) => !a)) {
    return { ok: false, mensagem: "Preencha o enunciado e as 5 alternativas." };
  }
  if (!LETRAS.includes(correta)) return { ok: false, mensagem: "Escolha a alternativa correta." };

  const { error } = id
    ? await supabase.from("questoes").update(dados).eq("id", id)
    : await supabase.from("questoes").insert({ ...dados, topico_id: topicoId });
  atualizar(topicoId);
  return error ? { ok: false, mensagem: error.message } : { ok: true, mensagem: id ? "Salvo!" : "Questão criada!" };
}

export async function apagarItem(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const tabela = texto(formData, "tabela");
  if (tabela !== "flashcards" && tabela !== "questoes") return { ok: false, mensagem: "Item inválido." };
  const { error } = await supabase.from(tabela).delete().eq("id", texto(formData, "id"));
  atualizar(texto(formData, "topico_id"));
  return error ? { ok: false, mensagem: error.message } : { ok: true, mensagem: "Apagado." };
}

// Muda o status de TUDO do tópico de uma vez (aula, flashcards e questões)
export async function mudarStatusDeTudo(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const topicoId = texto(formData, "topico_id");
  const status = lerStatus(formData);
  const revisado_em = status === "rascunho" ? null : new Date().toISOString();

  const resultados = await Promise.all([
    supabase.from("aulas").update({ status, revisado_em }).eq("topico_id", topicoId),
    supabase.from("flashcards").update({ status }).eq("topico_id", topicoId),
    supabase.from("questoes").update({ status }).eq("topico_id", topicoId),
  ]);
  const erro = resultados.find((r) => r.error)?.error;
  atualizar(topicoId);
  if (erro) return { ok: false, mensagem: erro.message };
  return {
    ok: true,
    mensagem: status === "publicado" ? "Publicado! Os alunos já veem este conteúdo." : `Tudo marcado como ${status}.`,
  };
}

// ---------------------------------------------------------------------
// MATERIAIS (link ou arquivo)
// ---------------------------------------------------------------------

export async function salvarMaterialLink(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const topicoId = texto(formData, "topico_id");
  const titulo = texto(formData, "titulo");
  const url = texto(formData, "url");
  if (!titulo) return { ok: false, mensagem: "Escreva um título." };
  if (!/^https?:\/\//i.test(url)) return { ok: false, mensagem: "O link precisa começar com https://" };
  const tipo = /youtube\.com|youtu\.be|vimeo\.com/i.test(url) ? "video" : "link";
  const { error } = await supabase.from("materiais").insert({ topico_id: topicoId, titulo, url, tipo });
  atualizar(topicoId);
  return error ? { ok: false, mensagem: error.message } : { ok: true, mensagem: "Material adicionado!" };
}

// Chamado pelo navegador DEPOIS de enviar o arquivo ao Storage
export async function registrarArquivo(topicoId: string, titulo: string, caminho: string, tipoArquivo: string) {
  const { supabase } = await exigirAdmin();
  const tipo = tipoArquivo.startsWith("video/") ? "video" : tipoArquivo.startsWith("image/") ? "imagem" : "pdf";
  const { error } = await supabase.from("materiais").insert({ topico_id: topicoId, titulo, arquivo: caminho, tipo });
  atualizar(topicoId);
  return error ? error.message : null;
}

export async function apagarMaterial(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const id = texto(formData, "id");
  const { data: material } = await supabase.from("materiais").select("arquivo").eq("id", id).single();
  if (material?.arquivo) await supabase.storage.from("materiais").remove([material.arquivo]);
  const { error } = await supabase.from("materiais").delete().eq("id", id);
  atualizar(texto(formData, "topico_id"));
  return error ? { ok: false, mensagem: error.message } : { ok: true, mensagem: "Material apagado." };
}
