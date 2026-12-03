import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adicionarTopicos, moverTopico, salvarMateria } from "@/app/admin/acoes";
import { BotoesOrdem } from "@/components/admin/BotoesOrdem";
import { AreaAdmin, CampoAdmin, FormAcao, SeloStatus, SelecaoAdmin } from "@/components/admin/FormAcao";
import { exigirAdmin } from "@/lib/admin";

export const metadata: Metadata = { title: "Matéria" };

type Topico = {
  id: string;
  titulo: string;
  ordem: number;
  aulas: { status: string } | null;
  flashcards: { count: number }[];
  questoes: { count: number }[];
};

export default async function PaginaMateria({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await exigirAdmin();
  const [{ data: materia }, { data: topicos }] = await Promise.all([
    supabase.from("materias").select("id, nome, tipo, cargo_materias(cargos(id, nome))").eq("id", id).maybeSingle(),
    supabase
      .from("topicos")
      .select("id, titulo, ordem, aulas(status), flashcards(count), questoes(count)")
      .eq("materia_id", id)
      .order("ordem")
      .order("titulo")
      .returns<Topico[]>(),
  ]);
  if (!materia) notFound();
  const cargos = (materia.cargo_materias as unknown as { cargos: { id: string; nome: string } }[]).map((c) => c.cargos);
  const lista = topicos ?? [];

  return (
    <div className="space-y-6">
      <div>
        {cargos.length === 1 && (
          <Link href={`/admin/cargos/${cargos[0].id}`} className="text-sm text-texto-suave hover:text-texto">
            ← {cargos[0].nome}
          </Link>
        )}
        <h1 className="font-titulo text-2xl font-semibold">{materia.nome}</h1>
        {cargos.length > 1 && (
          <p className="text-sm text-texto-suave">Compartilhada por {cargos.length} cargos: o conteúdo vale para todos.</p>
        )}
      </div>

      <section className="space-y-2">
        <h2 className="font-titulo text-lg font-semibold">Tópicos ({lista.length})</h2>
        <ul className="space-y-2">
          {lista.map((t, i) => (
            <li key={t.id} className="flex items-center gap-2 rounded-xl border border-borda bg-superficie p-2">
              <BotoesOrdem
                acao={moverTopico}
                campos={{ materia_id: id, id: t.id }}
                primeiro={i === 0}
                ultimo={i === lista.length - 1}
              />
              <Link href={`/admin/topicos/${t.id}`} className="min-w-0 flex-1 py-1 hover:text-destaque-forte">
                <span className="block font-medium">{t.titulo}</span>
                <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-texto-suave">
                  Aula <SeloStatus status={t.aulas?.status} /> · {t.flashcards[0]?.count ?? 0} flashcards ·{" "}
                  {t.questoes[0]?.count ?? 0} questões
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <details className="rounded-card border border-borda bg-superficie p-4">
          <summary className="min-h-11 cursor-pointer content-center font-semibold">+ Adicionar tópicos</summary>
          <FormAcao acao={adicionarTopicos} botao="Adicionar" className="mt-3" limparAoSalvar>
            <input type="hidden" name="materia_id" value={id} />
            <AreaAdmin rotulo="Um tópico por linha" nome="titulos" linhas={6} obrigatorio />
          </FormAcao>
        </details>
      </section>

      <section className="rounded-card border border-borda bg-superficie p-4">
        <h2 className="mb-3 font-titulo text-lg font-semibold">Dados da matéria</h2>
        <FormAcao acao={salvarMateria} botao="Salvar matéria">
          <input type="hidden" name="id" value={id} />
          <div className="grid gap-3 sm:grid-cols-2">
            <CampoAdmin rotulo="Nome" nome="nome" valor={materia.nome} obrigatorio />
            <SelecaoAdmin
              rotulo="Tipo"
              nome="tipo"
              valor={materia.tipo}
              opcoes={[
                { valor: "geral", rotulo: "Conhecimentos gerais" },
                { valor: "especifica", rotulo: "Conhecimentos específicos" },
              ]}
            />
          </div>
        </FormAcao>
      </section>
    </div>
  );
}
