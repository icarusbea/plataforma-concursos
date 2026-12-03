"use server";

// Ações do aluno durante o estudo. Todas rodam no servidor e usam o login
// do aluno: o RLS do banco garante que cada um só mexe nos próprios dados,
// e o XP é calculado pelo próprio banco.

import { revalidatePath } from "next/cache";
import { criarClienteServidor } from "@/lib/supabase/server";
import { hojeEmBrasilia } from "@/lib/formatar";

// Marca ou desmarca um tópico como concluído
export async function marcarTopico(topicoId: string, concluido: boolean) {
  const supabase = await criarClienteServidor();
  if (concluido) {
    const { error } = await supabase.from("progresso_topicos").insert({ topico_id: topicoId });
    // 23505 = já estava concluído; tudo bem
    if (error && error.code !== "23505") return { erro: "Não foi possível salvar." };
  } else {
    const { error } = await supabase.from("progresso_topicos").delete().eq("topico_id", topicoId);
    if (error) return { erro: "Não foi possível salvar." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

// Botão "Estudei hoje"
export async function registrarEstudoHoje() {
  const supabase = await criarClienteServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) return;

  const { data: perfil } = await supabase
    .from("profiles")
    .select("horas_dia")
    .eq("id", auth.user.id)
    .single();

  // Se já registrou hoje, não faz nada (o XP do dia é dado uma vez só)
  const { error } = await supabase
    .from("dias_estudo")
    .insert({ minutos: Math.round(Number(perfil?.horas_dia ?? 1) * 60) });
  if (error && error.code !== "23505") console.error("registrarEstudoHoje", error.message);

  revalidatePath("/painel");
}

// Flashcards: "errei", "difícil" ou "fácil" decidem quando o cartão volta
export async function avaliarFlashcard(flashcardId: string, nota: "errei" | "dificil" | "facil") {
  const supabase = await criarClienteServidor();

  // Como o cartão estava na última revisão (se já foi revisado)
  const { data: anterior } = await supabase
    .from("flashcard_revisoes")
    .select("intervalo, facilidade")
    .eq("flashcard_id", flashcardId)
    .maybeSingle();

  let intervalo = anterior?.intervalo ?? 0;
  let facilidade = Number(anterior?.facilidade ?? 2.5);

  if (nota === "errei") {
    intervalo = 1; // volta amanhã
    facilidade = Math.max(1.3, facilidade - 0.2);
  } else if (nota === "dificil") {
    intervalo = Math.max(2, Math.round(intervalo * 1.2));
    facilidade = Math.max(1.3, facilidade - 0.15);
  } else {
    intervalo = intervalo < 1 ? 4 : Math.round(intervalo * facilidade);
    facilidade = Math.min(3, facilidade + 0.15);
  }
  intervalo = Math.min(intervalo, 365);

  const [a, m, d] = hojeEmBrasilia().split("-").map(Number);
  const proxima = new Date(Date.UTC(a, m - 1, d + intervalo)).toISOString().slice(0, 10);

  const { error } = await supabase.from("flashcard_revisoes").upsert(
    {
      flashcard_id: flashcardId,
      proxima_revisao: proxima,
      intervalo,
      facilidade: Number(facilidade.toFixed(2)),
    },
    { onConflict: "user_id,flashcard_id" },
  );
  if (error) return { erro: "Não foi possível salvar." };
  return { intervalo, facilidade, proxima };
}

// Responde uma questão. O banco confere se acertou.
export async function responderQuestao(questaoId: string, alternativa: string) {
  const supabase = await criarClienteServidor();
  const { data, error } = await supabase
    .from("respostas")
    .insert({ questao_id: questaoId, alternativa })
    .select("acertou")
    .single();
  if (error) return { erro: "Não foi possível salvar sua resposta." };
  return { acertou: Boolean(data.acertou) };
}

// "Reportar erro" numa questão
export async function reportarErro(questaoId: string, mensagem: string) {
  const texto = mensagem.trim();
  if (texto.length < 3) return { erro: "Conte em poucas palavras qual é o erro." };
  const supabase = await criarClienteServidor();
  const { error } = await supabase
    .from("reportes_erro")
    .insert({ questao_id: questaoId, mensagem: texto.slice(0, 1000) });
  if (error) return { erro: "Não foi possível enviar. Tente de novo." };
  return { ok: true };
}

// "Meus materiais": o aluno salva links e anotações no tópico
export async function salvarMeuMaterial(
  _: { erro?: string; ok?: boolean } | undefined,
  formData: FormData,
) {
  const topicoId = String(formData.get("topico_id") ?? "");
  const titulo = String(formData.get("titulo") ?? "").trim();
  const url = String(formData.get("url") ?? "").trim();
  const nota = String(formData.get("nota") ?? "").trim();

  if (!titulo) return { erro: "Dê um título." };
  if (url && !/^https?:\/\//i.test(url)) return { erro: "O link precisa começar com http:// ou https://" };

  const supabase = await criarClienteServidor();
  const { error } = await supabase.from("meus_materiais").insert({
    topico_id: topicoId,
    titulo: titulo.slice(0, 200),
    url: url || null,
    nota: nota.slice(0, 5000) || null,
  });
  if (error) return { erro: "Não foi possível salvar." };
  revalidatePath(`/topico/${topicoId}`);
  return { ok: true };
}

export async function apagarMeuMaterial(id: string, topicoId: string) {
  const supabase = await criarClienteServidor();
  await supabase.from("meus_materiais").delete().eq("id", id);
  revalidatePath(`/topico/${topicoId}`);
}
