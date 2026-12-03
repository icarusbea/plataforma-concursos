import type { Metadata } from "next";
import Link from "next/link";
import { salvarTeto } from "@/app/admin/acoes";
import { CampoAdmin, FormAcao } from "@/components/admin/FormAcao";
import { dolar, exigirAdmin, gastoDoMes } from "@/lib/admin";
import { MODELO_GRANDE, MODELO_PEQUENO } from "@/lib/ia";

export const metadata: Metadata = { title: "Custos da IA" };

const NOMES_TIPO: Record<string, string> = { aula: "Aula", flashcards: "Flashcards", questoes: "Questões", edital: "Edital" };

// Quanto a IA custou neste mês, com o teto e as últimas chamadas
export default async function PaginaCustos() {
  const { supabase } = await exigirAdmin();
  const [custo, { data: usos }] = await Promise.all([
    gastoDoMes(supabase),
    supabase
      .from("uso_ia")
      .select("id, criado_em, tipo, modelo, tokens_entrada, tokens_saida, custo_usd, sucesso, erro, topico_id, topicos(titulo)")
      .order("criado_em", { ascending: false })
      .limit(50),
  ]);
  const porcentagem = custo.teto ? Math.min(100, (custo.gasto / custo.teto) * 100) : 100;

  return (
    <div className="space-y-6">
      <h1 className="font-titulo text-2xl font-semibold">Custos da IA</h1>

      <section className="rounded-card border border-borda bg-superficie p-4">
        <p className="text-sm text-texto-suave">Gasto estimado neste mês</p>
        <p className="font-titulo text-3xl font-semibold">
          {dolar(custo.gasto)} <span className="text-base font-normal text-texto-suave">de {dolar(custo.teto)}</span>
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-fundo" aria-hidden="true">
          <div className={`h-full rounded-full ${custo.estourou ? "bg-erro" : "bg-destaque"}`} style={{ width: `${porcentagem}%` }} />
        </div>
        {custo.estourou && (
          <p className="mt-2 text-sm text-erro">Teto atingido: a geração com IA fica parada até o mês virar ou você aumentar o teto.</p>
        )}
        <p className="mt-3 text-xs text-texto-suave">
          Valores estimados pela tabela de preços do código. A cobrança real fica em console.anthropic.com → Usage/Billing.
          Modelos: {MODELO_GRANDE} (aulas, questões, edital) e {MODELO_PEQUENO} (flashcards).
        </p>
        <FormAcao acao={salvarTeto} botao="Salvar teto" className="mt-3 max-w-xs">
          <CampoAdmin rotulo="Teto mensal (US$)" nome="teto" tipo="number" valor={custo.teto} obrigatorio />
        </FormAcao>
      </section>

      <section>
        <h2 className="mb-2 font-titulo text-lg font-semibold">Últimas 50 chamadas</h2>
        {!usos?.length && <p className="text-texto-suave">Nenhuma chamada ainda.</p>}
        <ul className="divide-y divide-borda rounded-card border border-borda bg-superficie">
          {(usos ?? []).map((u) => (
            <li key={u.id} className="flex items-start justify-between gap-3 p-3 text-sm">
              <div className="min-w-0">
                <p className="font-medium">
                  {u.sucesso ? "✓" : "✗"} {NOMES_TIPO[u.tipo] ?? u.tipo}
                  {u.topico_id && (
                    <>
                      {" · "}
                      <Link href={`/admin/topicos/${u.topico_id}`} className="text-destaque-forte underline">
                        {(u.topicos as unknown as { titulo: string } | null)?.titulo ?? "tópico"}
                      </Link>
                    </>
                  )}
                </p>
                <p className="text-xs text-texto-suave">
                  {new Date(u.criado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })} · {u.modelo} ·{" "}
                  {u.tokens_entrada + u.tokens_saida} tokens
                </p>
                {u.erro && <p className="text-xs text-erro">{u.erro}</p>}
              </div>
              <span className="shrink-0 font-semibold">{dolar(Number(u.custo_usd))}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
