import type { Metadata } from "next";
import Link from "next/link";
import { mudarStatusReporte } from "@/app/admin/acoes";
import { FormAcao } from "@/components/admin/FormAcao";
import { exigirAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Reportes de erro" };

const FILTROS = [
  { valor: "aberto", rotulo: "Abertos" },
  { valor: "corrigido", rotulo: "Corrigidos" },
  { valor: "arquivado", rotulo: "Arquivados" },
];

type Reporte = {
  id: string;
  mensagem: string;
  status: string;
  criado_em: string;
  questoes: { enunciado: string; topico_id: string; topicos: { titulo: string } } | null;
};

// Erros que os alunos apontaram nas questões
export default async function PaginaReportes({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status: statusParam } = await searchParams;
  const status = FILTROS.some((f) => f.valor === statusParam) ? statusParam! : "aberto";
  const { supabase } = await exigirAdmin();
  const { data: reportes } = await supabase
    .from("reportes_erro")
    .select("id, mensagem, status, criado_em, questoes(enunciado, topico_id, topicos(titulo))")
    .eq("status", status)
    .order("criado_em", { ascending: false })
    .limit(100)
    .returns<Reporte[]>();

  return (
    <div className="space-y-4">
      <h1 className="font-titulo text-2xl font-semibold">Reportes de erro</h1>
      <nav className="flex gap-2" aria-label="Filtrar reportes">
        {FILTROS.map((f) => (
          <Link
            key={f.valor}
            href={`/admin/reportes?status=${f.valor}`}
            aria-current={f.valor === status ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-xl border border-borda px-3 text-sm font-medium aria-[current=page]:border-destaque aria-[current=page]:text-destaque-forte"
          >
            {f.rotulo}
          </Link>
        ))}
      </nav>

      {!reportes?.length && <p className="text-texto-suave">Nenhum reporte aqui. 🎉</p>}

      <ul className="space-y-3">
        {(reportes ?? []).map((r) => (
          <li key={r.id} className="space-y-2 rounded-card border border-borda bg-superficie p-4">
            <p className="text-xs text-texto-suave">
              {new Date(r.criado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}
              {r.questoes && <> · {r.questoes.topicos.titulo}</>}
            </p>
            <p className="font-medium">“{r.mensagem}”</p>
            {r.questoes && (
              <p className="rounded-xl bg-fundo p-3 text-sm text-texto-suave">
                {r.questoes.enunciado.slice(0, 220)}
                {r.questoes.enunciado.length > 220 && "…"}
              </p>
            )}
            <div className="flex flex-wrap items-start gap-2">
              {r.questoes && (
                <Link
                  href={`/admin/topicos/${r.questoes.topico_id}`}
                  className="mt-2 inline-flex min-h-11 items-center rounded-xl border border-borda px-4 text-sm font-semibold hover:border-destaque"
                >
                  Abrir e corrigir
                </Link>
              )}
              {r.status !== "corrigido" && (
                <FormAcao acao={mudarStatusReporte} botao="Marcar como corrigido">
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value="corrigido" />
                </FormAcao>
              )}
              {r.status !== "arquivado" && (
                <FormAcao acao={mudarStatusReporte} botao="Arquivar" variante="secundario">
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value="arquivado" />
                </FormAcao>
              )}
              {r.status !== "aberto" && (
                <FormAcao acao={mudarStatusReporte} botao="Reabrir" variante="secundario">
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value="aberto" />
                </FormAcao>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
