import type { Metadata } from "next";
import Link from "next/link";
import { SeloStatus } from "@/components/admin/FormAcao";
import { FormConcurso } from "@/components/admin/FormConcurso";
import { exigirAdmin } from "@/lib/admin";
import { dataPorExtenso } from "@/lib/formatar";

export const metadata: Metadata = { title: "Concursos" };

export default async function PaginaConcursos() {
  const { supabase } = await exigirAdmin();
  const { data: concursos } = await supabase
    .from("concursos")
    .select("id, nome, banca, data_prova, status, cargos(count)")
    .order("criado_em", { ascending: false });

  return (
    <div className="space-y-6">
      <h1 className="font-titulo text-2xl font-semibold">Concursos</h1>

      <ul className="space-y-2">
        {(concursos ?? []).map((c) => (
          <li key={c.id}>
            <Link
              href={`/admin/concursos/${c.id}`}
              className="block rounded-card border border-borda bg-superficie p-4 hover:border-destaque"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold">{c.nome}</span>
                <SeloStatus status={c.status} />
              </div>
              <p className="mt-1 text-sm text-texto-suave">
                {c.banca || "Banca não informada"} · {(c.cargos as unknown as { count: number }[])[0]?.count ?? 0} cargos
                {c.data_prova && ` · prova em ${dataPorExtenso(c.data_prova)}`}
              </p>
            </Link>
          </li>
        ))}
      </ul>

      <details className="rounded-card border border-borda bg-superficie p-4">
        <summary className="min-h-11 cursor-pointer content-center font-semibold">+ Novo concurso</summary>
        <div className="mt-3">
          <FormConcurso />
        </div>
      </details>
    </div>
  );
}
