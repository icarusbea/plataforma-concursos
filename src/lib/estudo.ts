import type { SupabaseClient } from "@supabase/supabase-js";
import { hojeEmBrasilia } from "./formatar";

export type TopicoEdital = { id: string; titulo: string; ordem: number; concluido: boolean; concluidoEm: string | null };
export type MateriaEdital = {
  id: string;
  nome: string;
  tipo: "geral" | "especifica";
  peso: number;
  topicos: TopicoEdital[];
};

type LinhaCargoMateria = {
  ordem: number;
  materias: {
    id: string;
    nome: string;
    tipo: "geral" | "especifica";
    topicos: { id: string; titulo: string; ordem: number }[];
  };
};

// Nome curto para as colunas ("Conhecimentos Específicos — X" vira "Específicas")
export function nomeCurto(nome: string) {
  return nome.startsWith("Conhecimentos Específicos") ? "Conhecimentos Específicos" : nome;
}

// Data (no horário de Brasília) de um carimbo de data/hora do banco
export function dataBrasilia(carimbo: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date(carimbo));
}

// Carrega o edital do cargo (matérias e tópicos em ordem) com o progresso do aluno.
// O progresso é por tópico: como as matérias gerais são compartilhadas,
// o que o aluno concluiu nelas vale para qualquer cargo.
export async function carregarEdital(
  supabase: SupabaseClient,
  cargo: { id: string; peso_gerais: number; peso_especificas: number },
) {
  const [{ data: linhas }, { data: progresso }] = await Promise.all([
    supabase
      .from("cargo_materias")
      .select("ordem, materias(id, nome, tipo, topicos(id, titulo, ordem))")
      .eq("cargo_id", cargo.id)
      .order("ordem")
      .returns<LinhaCargoMateria[]>(),
    supabase.from("progresso_topicos").select("topico_id, concluido_em"),
  ]);

  const concluidos = new Map<string, string>(
    (progresso ?? []).map((p) => [p.topico_id as string, p.concluido_em as string]),
  );

  const materias: MateriaEdital[] = (linhas ?? []).map(({ materias: m }) => ({
    id: m.id,
    nome: m.nome,
    tipo: m.tipo,
    peso: Number(m.tipo === "geral" ? cargo.peso_gerais : cargo.peso_especificas),
    topicos: [...m.topicos]
      .sort((a, b) => a.ordem - b.ordem)
      .map((t) => ({
        ...t,
        concluido: concluidos.has(t.id),
        concluidoEm: concluidos.get(t.id) ?? null,
      })),
  }));

  const total = materias.reduce((s, m) => s + m.topicos.length, 0);
  const feitos = materias.reduce((s, m) => s + m.topicos.filter((t) => t.concluido).length, 0);
  const hoje = hojeEmBrasilia();

  return {
    materias,
    total,
    feitos,
    porcentagem: total ? (feitos / total) * 100 : 0,
    hoje,
  };
}
