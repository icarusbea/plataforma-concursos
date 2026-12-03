"use server";

// AÇÕES DO PAINEL ADMIN: concursos, cargos, matérias, tópicos, reportes e teto da IA.
// Cada ação confere se quem chamou é admin (e o banco confere de novo, pelo RLS).

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { exigirAdmin, numero, texto, type EstadoAcao } from "@/lib/admin";

type Erro = { code?: string; message: string } | null;

// Transforma o erro do banco numa frase em português
function resposta(erro: Erro, sucesso = "Salvo!"): EstadoAcao {
  if (!erro) return { ok: true, mensagem: sucesso };
  if (erro.code === "23505") return { ok: false, mensagem: "Já existe um item com esse nome." };
  if (erro.code === "23514") return { ok: false, mensagem: "Algum campo tem um valor que não é aceito." };
  return { ok: false, mensagem: `Não deu certo: ${erro.message}` };
}

// Troca um item de lugar com o vizinho de cima ou de baixo e renumera a lista
async function reordenar(
  lista: { chave: string; ordem: number }[],
  chave: string,
  direcao: string,
  gravar: (chave: string, ordem: number) => PromiseLike<{ error: Erro }>,
) {
  const i = lista.findIndex((l) => l.chave === chave);
  const j = direcao === "cima" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= lista.length) return null;
  [lista[i], lista[j]] = [lista[j], lista[i]];
  for (let pos = 0; pos < lista.length; pos++) {
    if (lista[pos].ordem !== pos) {
      const { error } = await gravar(lista[pos].chave, pos);
      if (error) return error;
    }
  }
  return null;
}

// ---------------------------------------------------------------------
// CONCURSOS
// ---------------------------------------------------------------------

export async function salvarConcurso(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const id = texto(formData, "id");
  const dados = {
    nome: texto(formData, "nome"),
    orgaos: texto(formData, "orgaos"),
    banca: texto(formData, "banca"),
    data_prova: texto(formData, "data_prova") || null,
    inscricoes_inicio: texto(formData, "inscricoes_inicio") || null,
    inscricoes_fim: texto(formData, "inscricoes_fim") || null,
    edital_url: texto(formData, "edital_url") || null,
    status: texto(formData, "status") === "publicado" ? "publicado" : "rascunho",
  };
  if (!dados.nome) return { ok: false, mensagem: "Escreva o nome do concurso." };

  if (id) {
    const { error } = await supabase.from("concursos").update(dados).eq("id", id);
    revalidatePath("/admin", "layout");
    return resposta(error);
  }
  const { data, error } = await supabase.from("concursos").insert(dados).select("id").single();
  if (error) return resposta(error);
  redirect(`/admin/concursos/${data.id}`);
}

// ---------------------------------------------------------------------
// CARGOS
// ---------------------------------------------------------------------

export async function salvarCargo(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const id = texto(formData, "id");
  const dados = {
    nome: texto(formData, "nome"),
    escolaridade: texto(formData, "escolaridade"),
    so_ensino_medio: formData.get("so_ensino_medio") === "sim",
    vagas: numero(formData, "vagas"),
    salario: numero(formData, "salario"),
    turno: texto(formData, "turno") || null,
    qtd_gerais: numero(formData, "qtd_gerais") ?? 20,
    qtd_especificas: numero(formData, "qtd_especificas") ?? 30,
    peso_gerais: numero(formData, "peso_gerais") ?? 1,
    peso_especificas: numero(formData, "peso_especificas") ?? 2,
    nota_minima: numero(formData, "nota_minima") ?? 6,
  };
  if (!dados.nome) return { ok: false, mensagem: "Escreva o nome do cargo." };

  if (id) {
    const { error } = await supabase.from("cargos").update(dados).eq("id", id);
    revalidatePath("/admin", "layout");
    return resposta(error);
  }
  const concursoId = texto(formData, "concurso_id");
  const { data, error } = await supabase
    .from("cargos")
    .insert({ ...dados, concurso_id: concursoId })
    .select("id")
    .single();
  if (error) return resposta(error);
  redirect(`/admin/cargos/${data.id}`);
}

export async function apagarCargo(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const { data: cargo } = await supabase.from("cargos").select("concurso_id").eq("id", texto(formData, "id")).single();
  const { error } = await supabase.from("cargos").delete().eq("id", texto(formData, "id"));
  if (error) {
    if (error.code === "23503") return { ok: false, mensagem: "Há alunos estudando para este cargo. Não dá para apagar." };
    return resposta(error);
  }
  redirect(`/admin/concursos/${cargo?.concurso_id ?? ""}`);
}

// ---------------------------------------------------------------------
// MATÉRIAS (dentro de um cargo)
// ---------------------------------------------------------------------

export async function adicionarMateriaAoCargo(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const cargoId = texto(formData, "cargo_id");
  let materiaId = texto(formData, "materia_id");
  const novoNome = texto(formData, "novo_nome");

  // Criar uma matéria nova
  if (!materiaId && novoNome) {
    const tipo = texto(formData, "tipo") === "especifica" ? "especifica" : "geral";
    const { data, error } = await supabase.from("materias").insert({ nome: novoNome, tipo }).select("id").single();
    if (error) return resposta(error);
    materiaId = data.id;
  }
  if (!materiaId) return { ok: false, mensagem: "Escolha uma matéria ou escreva o nome de uma nova." };

  const { count } = await supabase.from("cargo_materias").select("*", { count: "exact", head: true }).eq("cargo_id", cargoId);
  const { error } = await supabase.from("cargo_materias").insert({ cargo_id: cargoId, materia_id: materiaId, ordem: count ?? 0 });
  if (error?.code === "23505") return { ok: false, mensagem: "Essa matéria já está no cargo." };

  // Matéria usada em mais de um cargo passa a ser "compartilhada"
  const { count: usos } = await supabase.from("cargo_materias").select("*", { count: "exact", head: true }).eq("materia_id", materiaId);
  if ((usos ?? 0) > 1) await supabase.from("materias").update({ compartilhada: true }).eq("id", materiaId);

  revalidatePath(`/admin/cargos/${cargoId}`);
  return resposta(error, "Matéria adicionada!");
}

export async function moverMateria(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const cargoId = texto(formData, "cargo_id");
  const { data } = await supabase.from("cargo_materias").select("materia_id, ordem").eq("cargo_id", cargoId).order("ordem");
  const erro = await reordenar(
    (data ?? []).map((l) => ({ chave: l.materia_id, ordem: l.ordem })),
    texto(formData, "materia_id"),
    texto(formData, "direcao"),
    (chave, ordem) => supabase.from("cargo_materias").update({ ordem }).eq("cargo_id", cargoId).eq("materia_id", chave),
  );
  revalidatePath(`/admin/cargos/${cargoId}`);
  return erro ? resposta(erro) : null;
}

export async function tirarMateriaDoCargo(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const cargoId = texto(formData, "cargo_id");
  const { error } = await supabase
    .from("cargo_materias")
    .delete()
    .eq("cargo_id", cargoId)
    .eq("materia_id", texto(formData, "materia_id"));
  revalidatePath(`/admin/cargos/${cargoId}`);
  return resposta(error, "Matéria retirada do cargo.");
}

export async function salvarMateria(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const id = texto(formData, "id");
  const nome = texto(formData, "nome");
  if (!nome) return { ok: false, mensagem: "Escreva o nome da matéria." };
  const tipo = texto(formData, "tipo") === "especifica" ? "especifica" : "geral";
  const { error } = await supabase.from("materias").update({ nome, tipo }).eq("id", id);
  revalidatePath("/admin", "layout");
  return resposta(error);
}

// ---------------------------------------------------------------------
// TÓPICOS
// ---------------------------------------------------------------------

// Vários tópicos de uma vez: um por linha
export async function adicionarTopicos(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const materiaId = texto(formData, "materia_id");
  const titulos = [...new Set(texto(formData, "titulos").split("\n").map((t) => t.trim()).filter(Boolean))];
  if (!titulos.length) return { ok: false, mensagem: "Escreva pelo menos um tópico (um por linha)." };

  const { count } = await supabase.from("topicos").select("*", { count: "exact", head: true }).eq("materia_id", materiaId);
  const { data, error } = await supabase
    .from("topicos")
    .upsert(
      titulos.map((titulo, i) => ({ materia_id: materiaId, titulo, ordem: (count ?? 0) + i })),
      { onConflict: "materia_id,titulo", ignoreDuplicates: true },
    )
    .select("id");
  revalidatePath(`/admin/materias/${materiaId}`);
  return resposta(error, `${data?.length ?? 0} tópico(s) adicionado(s).`);
}

export async function salvarTopico(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const titulo = texto(formData, "titulo");
  if (!titulo) return { ok: false, mensagem: "O título não pode ficar vazio." };
  const { error } = await supabase.from("topicos").update({ titulo }).eq("id", texto(formData, "id"));
  revalidatePath("/admin", "layout");
  return resposta(error);
}

export async function moverTopico(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const materiaId = texto(formData, "materia_id");
  const { data } = await supabase.from("topicos").select("id, ordem").eq("materia_id", materiaId).order("ordem").order("titulo");
  const erro = await reordenar(
    (data ?? []).map((l) => ({ chave: l.id, ordem: l.ordem })),
    texto(formData, "id"),
    texto(formData, "direcao"),
    (chave, ordem) => supabase.from("topicos").update({ ordem }).eq("id", chave),
  );
  revalidatePath(`/admin/materias/${materiaId}`);
  return erro ? resposta(erro) : null;
}

export async function apagarTopico(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const { error } = await supabase.from("topicos").delete().eq("id", texto(formData, "id"));
  revalidatePath(`/admin/materias/${texto(formData, "materia_id")}`);
  return resposta(error, "Tópico apagado.");
}

// ---------------------------------------------------------------------
// REPORTES DE ERRO e TETO DA IA
// ---------------------------------------------------------------------

export async function mudarStatusReporte(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const status = texto(formData, "status");
  if (!["aberto", "corrigido", "arquivado"].includes(status)) return { ok: false, mensagem: "Status inválido." };
  const { error } = await supabase.from("reportes_erro").update({ status }).eq("id", texto(formData, "id"));
  revalidatePath("/admin", "layout");
  return resposta(error, status === "corrigido" ? "Marcado como corrigido." : status === "arquivado" ? "Arquivado." : "Reaberto.");
}

export async function salvarTeto(_: EstadoAcao, formData: FormData): Promise<EstadoAcao> {
  const { supabase } = await exigirAdmin();
  const teto = numero(formData, "teto");
  if (teto === null || teto < 0) return { ok: false, mensagem: "Escreva um valor em dólar, por exemplo 20." };
  const { error } = await supabase.from("configuracoes").upsert({ chave: "teto_ia_usd", valor: String(teto) });
  revalidatePath("/admin", "layout");
  return resposta(error, "Teto atualizado!");
}
