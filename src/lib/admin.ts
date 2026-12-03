import "server-only";

import { notFound } from "next/navigation";
import { hojeEmBrasilia } from "@/lib/formatar";
import { exigirUsuario } from "@/lib/usuario";

// Confere se quem está logado é admin. Se não for, a página "não existe" (404).
// Use no começo de TODA página e ação do painel /admin.
export async function exigirAdmin() {
  const dados = await exigirUsuario();
  if (dados.perfil?.papel !== "admin") notFound();
  return dados;
}

type Supabase = Awaited<ReturnType<typeof exigirUsuario>>["supabase"];

// Primeiro instante do mês atual, no horário de Brasília
export function inicioDoMes() {
  const [ano, mes] = hojeEmBrasilia().split("-");
  return `${ano}-${mes}-01T00:00:00-03:00`;
}

// Quanto já se gastou com IA neste mês e qual é o teto (em dólar)
export async function gastoDoMes(supabase: Supabase) {
  const [{ data: usos }, { data: config }] = await Promise.all([
    supabase.from("uso_ia").select("custo_usd").gte("criado_em", inicioDoMes()),
    supabase.from("configuracoes").select("valor").eq("chave", "teto_ia_usd").maybeSingle(),
  ]);
  const gasto = (usos ?? []).reduce((soma, u) => soma + Number(u.custo_usd), 0);
  const teto = Number(config?.valor ?? 20);
  return { gasto, teto, estourou: gasto >= teto };
}

// "12.3456" -> "US$ 12,35"
export function dolar(valor: number) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
}

// Lê um campo de texto do formulário (sem espaços nas pontas)
export function texto(formData: FormData, nome: string) {
  return String(formData.get(nome) ?? "").trim();
}

// Lê um número do formulário ("1,5" também vale). Vazio vira null.
export function numero(formData: FormData, nome: string) {
  const valor = texto(formData, nome).replace(",", ".");
  if (!valor) return null;
  const n = Number(valor);
  return Number.isFinite(n) ? n : null;
}

// Resposta padrão das ações do painel (mostrada embaixo do botão)
export type EstadoAcao = { ok: boolean; mensagem: string } | null;
