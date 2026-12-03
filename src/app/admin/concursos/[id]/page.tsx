import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { salvarCargo } from "@/app/admin/acoes";
import { CampoAdmin, FormAcao } from "@/components/admin/FormAcao";
import { FormConcurso } from "@/components/admin/FormConcurso";
import { exigirAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Concurso" };

export default async function PaginaConcurso({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await exigirAdmin();
  const [{ data: concurso }, { data: cargos }] = await Promise.all([
    supabase.from("concursos").select("*").eq("id", id).maybeSingle(),
    supabase.from("cargos").select("id, nome, vagas, cargo_materias(count)").eq("concurso_id", id).order("nome"),
  ]);
  if (!concurso) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/concursos" className="text-sm text-texto-suave hover:text-texto">
          ← Concursos
        </Link>
        <h1 className="font-titulo text-2xl font-semibold">{concurso.nome}</h1>
      </div>

      <section className="rounded-card border border-borda bg-superficie p-4">
        <h2 className="mb-3 font-titulo text-lg font-semibold">Dados do concurso</h2>
        <FormConcurso concurso={concurso} />
      </section>

      <section className="space-y-2">
        <h2 className="font-titulo text-lg font-semibold">Cargos ({cargos?.length ?? 0})</h2>
        <ul className="space-y-2">
          {(cargos ?? []).map((c) => (
            <li key={c.id}>
              <Link
                href={`/admin/cargos/${c.id}`}
                className="block rounded-xl border border-borda bg-superficie px-4 py-3 hover:border-destaque"
              >
                <span className="font-medium">{c.nome}</span>
                <span className="block text-sm text-texto-suave">
                  {(c.cargo_materias as unknown as { count: number }[])[0]?.count ?? 0} matérias
                  {c.vagas !== null && ` · ${c.vagas} vagas`}
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <details className="rounded-card border border-borda bg-superficie p-4">
          <summary className="min-h-11 cursor-pointer content-center font-semibold">+ Novo cargo</summary>
          <FormAcao acao={salvarCargo} botao="Criar cargo" className="mt-3">
            <input type="hidden" name="concurso_id" value={id} />
            <CampoAdmin rotulo="Nome do cargo" nome="nome" obrigatorio />
            <p className="mt-2 text-xs text-texto-suave">Os outros dados (vagas, salário, pesos) você completa na próxima tela.</p>
          </FormAcao>
        </details>
      </section>
    </div>
  );
}
