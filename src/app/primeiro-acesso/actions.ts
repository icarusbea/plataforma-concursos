"use server";

import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

export type RespostaPrimeiroAcesso = { erro?: string } | undefined;

// Salva no perfil o concurso, o cargo, os dias e as horas de estudo.
export async function salvarPrimeiroAcesso(
  _: RespostaPrimeiroAcesso,
  formData: FormData,
): Promise<RespostaPrimeiroAcesso> {
  const supabase = await criarClienteServidor();
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/entrar");

  // Cargo: confere no banco se existe e se está publicado (o RLS garante)
  const cargoId = String(formData.get("cargo_id") ?? "");
  const { data: cargo } = await supabase
    .from("cargos")
    .select("id, concurso_id")
    .eq("id", cargoId)
    .maybeSingle();
  if (!cargo) return { erro: "Escolha um cargo." };

  // Dias da semana: números de 0 (domingo) a 6 (sábado)
  const dias = [...new Set(formData.getAll("dias").map(Number))]
    .filter((d) => Number.isInteger(d) && d >= 0 && d <= 6)
    .sort();
  if (dias.length === 0) return { erro: "Escolha pelo menos um dia de estudo." };

  // Horas por dia: entre meia hora e 12 horas
  const horas = Number(formData.get("horas"));
  if (!(horas >= 0.5 && horas <= 12)) return { erro: "Escolha quantas horas por dia." };

  const { error } = await supabase
    .from("profiles")
    .update({
      concurso_id: cargo.concurso_id,
      cargo_id: cargo.id,
      dias_estudo: dias,
      horas_dia: horas,
    })
    .eq("id", auth.user.id);

  if (error) return { erro: "Não foi possível salvar. Tente de novo." };
  redirect("/painel");
}
