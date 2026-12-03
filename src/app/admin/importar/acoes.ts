"use server";

// IMPORTAR EDITAL: a IA sugere matérias e tópicos; a admin revisa e salva.

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { dolar, exigirAdmin, gastoDoMes, texto, type EstadoAcao } from "@/lib/admin";
import { dividirEdital, iaConfigurada } from "@/lib/ia";

export type Proposta = { nome: string; tipo: "geral" | "especifica"; topicos: string[] }[];
export type EstadoAnalise = { ok: boolean; mensagem: string; proposta?: Proposta } | null;

const LIMITE_PDF_MB = 4;

export async function analisarEdital(_: EstadoAnalise, formData: FormData): Promise<EstadoAnalise> {
  const { supabase } = await exigirAdmin();
  const conteudo = texto(formData, "texto");
  const pdf = formData.get("pdf");
  const temPdf = pdf instanceof File && pdf.size > 0;

  if (!conteudo && !temPdf) return { ok: false, mensagem: "Cole o conteúdo programático ou escolha o PDF." };
  if (temPdf && pdf.type !== "application/pdf") return { ok: false, mensagem: "O arquivo precisa ser PDF." };
  if (temPdf && pdf.size > LIMITE_PDF_MB * 1024 * 1024) {
    return { ok: false, mensagem: `PDF grande demais (máx. ${LIMITE_PDF_MB} MB). Copie e cole só o conteúdo programático.` };
  }
  if (!iaConfigurada()) return { ok: false, mensagem: "Falta a chave da IA: crie ANTHROPIC_API_KEY na Vercel." };

  const { gasto, teto, estourou } = await gastoDoMes(supabase);
  if (estourou) return { ok: false, mensagem: `Teto do mês atingido (${dolar(gasto)} de ${dolar(teto)}).` };

  const pdfBase64 = temPdf ? Buffer.from(await pdf.arrayBuffer()).toString("base64") : undefined;
  const r = await dividirEdital(conteudo, pdfBase64);

  await supabase.from("uso_ia").insert({
    tipo: "edital",
    modelo: r.modelo,
    tokens_entrada: r.tokensEntrada,
    tokens_saida: r.tokensSaida,
    custo_usd: r.custo,
    sucesso: r.ok,
    erro: r.ok ? null : r.erro,
  });

  if (!r.ok) return { ok: false, mensagem: `A IA não conseguiu dividir o edital: ${r.erro}. Tente de novo.` };
  const total = r.dados.materias.reduce((s, m) => s + m.topicos.length, 0);
  return {
    ok: true,
    mensagem: `${r.dados.materias.length} matérias e ${total} tópicos sugeridos (custo ${dolar(r.custo)}). Revise abaixo.`,
    proposta: r.dados.materias,
  };
}

export async function salvarImportacao(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const cargoId = texto(formData, "cargo_id");
  const total = Number(texto(formData, "total"));
  if (!cargoId) return { ok: false, mensagem: "Escolha o cargo." };

  const { count: jaNoCargo } = await supabase
    .from("cargo_materias")
    .select("*", { count: "exact", head: true })
    .eq("cargo_id", cargoId);
  let ordemMateria = jaNoCargo ?? 0;
  let materiasSalvas = 0;
  let topicosSalvos = 0;

  for (let i = 0; i < total; i++) {
    if (formData.get(`m${i}_incluir`) !== "sim") continue;
    const nome = texto(formData, `m${i}_nome`);
    const tipo = texto(formData, `m${i}_tipo`) === "especifica" ? "especifica" : "geral";
    const titulos = [...new Set(texto(formData, `m${i}_topicos`).split("\n").map((t) => t.trim()).filter(Boolean))];
    if (!nome || !titulos.length) continue;

    // Usa a matéria que já existe com esse nome, ou cria uma nova
    let { data: materia } = await supabase.from("materias").select("id").eq("nome", nome).maybeSingle();
    if (!materia) {
      const criada = await supabase.from("materias").insert({ nome, tipo }).select("id").single();
      if (criada.error) return { ok: false, mensagem: `Erro na matéria "${nome}": ${criada.error.message}` };
      materia = criada.data;
    }

    // Liga a matéria ao cargo (se já estiver ligada, segue em frente)
    const ligacao = await supabase.from("cargo_materias").insert({ cargo_id: cargoId, materia_id: materia.id, ordem: ordemMateria });
    if (!ligacao.error) ordemMateria++;
    const { count: usos } = await supabase
      .from("cargo_materias")
      .select("*", { count: "exact", head: true })
      .eq("materia_id", materia.id);
    if ((usos ?? 0) > 1) await supabase.from("materias").update({ compartilhada: true }).eq("id", materia.id);

    // Tópicos novos entram no fim da lista; os repetidos são ignorados
    const { count: jaTem } = await supabase.from("topicos").select("*", { count: "exact", head: true }).eq("materia_id", materia.id);
    const { data: novos, error } = await supabase
      .from("topicos")
      .upsert(
        titulos.map((titulo, j) => ({ materia_id: materia.id, titulo, ordem: (jaTem ?? 0) + j })),
        { onConflict: "materia_id,titulo", ignoreDuplicates: true },
      )
      .select("id");
    if (error) return { ok: false, mensagem: `Erro nos tópicos de "${nome}": ${error.message}` };
    materiasSalvas++;
    topicosSalvos += novos?.length ?? 0;
  }

  if (!materiasSalvas) return { ok: false, mensagem: "Nenhuma matéria marcada para salvar." };
  revalidatePath("/admin", "layout");
  redirect(`/admin/cargos/${cargoId}?importados=${topicosSalvos}`);
}
