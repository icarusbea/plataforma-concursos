import Link from "next/link";
import { dolar, exigirAdmin, gastoDoMes } from "@/lib/admin";
import { iaConfigurada } from "@/lib/ia";

// Visão geral do painel admin
export default async function PaginaAdmin() {
  const { supabase } = await exigirAdmin();

  const contar = (tabela: string, status?: string) => {
    const consulta = supabase.from(tabela).select("*", { count: "exact", head: true });
    return status ? consulta.eq("status", status) : consulta;
  };
  const [topicos, aulasPub, aulasRasc, questoesPub, reportes, alunos, custo] = await Promise.all([
    contar("topicos"),
    contar("aulas", "publicado"),
    contar("aulas", "rascunho"),
    contar("questoes", "publicado"),
    contar("reportes_erro", "aberto"),
    contar("profiles"),
    gastoDoMes(supabase),
  ]);

  const cartoes = [
    { rotulo: "Tópicos cadastrados", valor: topicos.count ?? 0 },
    { rotulo: "Aulas publicadas", valor: aulasPub.count ?? 0 },
    { rotulo: "Aulas em rascunho", valor: aulasRasc.count ?? 0 },
    { rotulo: "Questões publicadas", valor: questoesPub.count ?? 0 },
    { rotulo: "Reportes abertos", valor: reportes.count ?? 0, href: "/admin/reportes" },
    { rotulo: "Contas criadas", valor: alunos.count ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <h1 className="font-titulo text-2xl font-semibold">Painel admin</h1>

      {!iaConfigurada() && (
        <p role="note" className="rounded-xl border border-destaque px-4 py-3 text-sm">
          A IA ainda não está ligada: falta criar a variável <strong>ANTHROPIC_API_KEY</strong> na Vercel (veja o README).
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {cartoes.map((c) => {
          const conteudo = (
            <>
              <p className="font-titulo text-3xl font-semibold">{c.valor}</p>
              <p className="text-sm text-texto-suave">{c.rotulo}</p>
            </>
          );
          return c.href ? (
            <Link key={c.rotulo} href={c.href} className="rounded-card border border-borda bg-superficie p-4 hover:border-destaque">
              {conteudo}
            </Link>
          ) : (
            <div key={c.rotulo} className="rounded-card border border-borda bg-superficie p-4">
              {conteudo}
            </div>
          );
        })}
      </div>

      <Link href="/admin/custos" className="block rounded-card border border-borda bg-superficie p-4 hover:border-destaque">
        <p className="text-sm text-texto-suave">Gasto com IA neste mês</p>
        <p className="font-titulo text-2xl font-semibold">
          {dolar(custo.gasto)} <span className="text-base font-normal text-texto-suave">de {dolar(custo.teto)}</span>
        </p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-fundo" aria-hidden="true">
          <div
            className={`h-full rounded-full ${custo.estourou ? "bg-erro" : "bg-destaque"}`}
            style={{ width: `${Math.min(100, custo.teto ? (custo.gasto / custo.teto) * 100 : 100)}%` }}
          />
        </div>
      </Link>

      <section className="rounded-card border border-borda bg-superficie p-4">
        <h2 className="font-titulo text-lg font-semibold">Como publicar conteúdo</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          <li>
            Abra <Link href="/admin/concursos" className="font-semibold text-destaque-forte underline">Concursos</Link> →
            cargo → matéria → tópico.
          </li>
          <li>Toque em <strong>Gerar com IA</strong> e espere (pode levar até 3 minutos).</li>
          <li>Leia e corrija a aula, os flashcards e as questões.</li>
          <li>Toque em <strong>Publicar tudo</strong>. Só então os alunos veem.</li>
        </ol>
      </section>
    </div>
  );
}
