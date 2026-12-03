import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { adicionarMateriaAoCargo, apagarCargo, moverMateria, salvarCargo, tirarMateriaDoCargo } from "@/app/admin/acoes";
import { CampoAdmin, FormAcao, SelecaoAdmin } from "@/components/admin/FormAcao";
import { BotoesOrdem } from "@/components/admin/BotoesOrdem";
import { exigirAdmin } from "@/lib/admin";
import type { Cargo } from "@/lib/tipos";

export const metadata: Metadata = { title: "Cargo" };

type Linha = { ordem: number; materias: { id: string; nome: string; tipo: string; topicos: { count: number }[] } };

export default async function PaginaCargo({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ importados?: string }>;
}) {
  const { id } = await params;
  const { importados } = await searchParams;
  const { supabase } = await exigirAdmin();
  const [{ data: cargo }, { data: linhas }, { data: todas }] = await Promise.all([
    supabase.from("cargos").select("*, concursos(id, nome)").eq("id", id).maybeSingle<Cargo & { concursos: { id: string; nome: string } }>(),
    supabase
      .from("cargo_materias")
      .select("ordem, materias(id, nome, tipo, topicos(count))")
      .eq("cargo_id", id)
      .order("ordem")
      .returns<Linha[]>(),
    supabase.from("materias").select("id, nome").order("nome"),
  ]);
  if (!cargo) notFound();

  const noCargo = new Set((linhas ?? []).map((l) => l.materias.id));
  const disponiveis = (todas ?? []).filter((m) => !noCargo.has(m.id));

  return (
    <div className="space-y-6">
      <div>
        <Link href={`/admin/concursos/${cargo.concursos.id}`} className="text-sm text-texto-suave hover:text-texto">
          ← {cargo.concursos.nome}
        </Link>
        <h1 className="font-titulo text-2xl font-semibold">{cargo.nome}</h1>
      </div>

      {importados !== undefined && (
        <p role="status" className="rounded-xl border border-verde px-4 py-3 text-sm text-verde">
          Importação concluída: {importados} tópico(s) novo(s). Confira a ordem das matérias abaixo.
        </p>
      )}

      <section className="space-y-2">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="font-titulo text-lg font-semibold">Matérias ({linhas?.length ?? 0})</h2>
          <Link href={`/admin/importar?cargo=${id}`} className="text-sm font-semibold text-destaque-forte underline">
            Importar do edital
          </Link>
        </div>
        <ul className="space-y-2">
          {(linhas ?? []).map((l, i) => (
            <li key={l.materias.id} className="flex items-center gap-2 rounded-xl border border-borda bg-superficie p-2">
              <BotoesOrdem
                acao={moverMateria}
                campos={{ cargo_id: id, materia_id: l.materias.id }}
                primeiro={i === 0}
                ultimo={i === (linhas?.length ?? 0) - 1}
              />
              <Link href={`/admin/materias/${l.materias.id}`} className="min-w-0 flex-1 py-1 hover:text-destaque-forte">
                <span className="block font-medium">{l.materias.nome}</span>
                <span className="block text-xs text-texto-suave">
                  {l.materias.tipo === "geral" ? "Conhecimentos gerais" : "Conhecimentos específicos"} ·{" "}
                  {l.materias.topicos[0]?.count ?? 0} tópicos
                </span>
              </Link>
              <FormAcao
                acao={tirarMateriaDoCargo}
                botao="Tirar"
                variante="perigo"
                confirmar={`Tirar "${l.materias.nome}" deste cargo? A matéria e os tópicos continuam existindo.`}
              >
                <input type="hidden" name="cargo_id" value={id} />
                <input type="hidden" name="materia_id" value={l.materias.id} />
              </FormAcao>
            </li>
          ))}
        </ul>

        <details className="rounded-card border border-borda bg-superficie p-4">
          <summary className="min-h-11 cursor-pointer content-center font-semibold">+ Adicionar matéria</summary>
          <FormAcao acao={adicionarMateriaAoCargo} botao="Adicionar" className="mt-3 space-y-3">
            <input type="hidden" name="cargo_id" value={id} />
            <SelecaoAdmin
              rotulo="Matéria que já existe"
              nome="materia_id"
              opcoes={[{ valor: "", rotulo: "— escolha, ou crie uma nova abaixo —" }, ...disponiveis.map((m) => ({ valor: m.id, rotulo: m.nome }))]}
            />
            <CampoAdmin rotulo="…ou nome da matéria nova" nome="novo_nome" />
            <SelecaoAdmin
              rotulo="Tipo (só para matéria nova)"
              nome="tipo"
              opcoes={[
                { valor: "geral", rotulo: "Conhecimentos gerais (peso menor)" },
                { valor: "especifica", rotulo: "Conhecimentos específicos (peso maior)" },
              ]}
            />
          </FormAcao>
        </details>
      </section>

      <section className="rounded-card border border-borda bg-superficie p-4">
        <h2 className="mb-3 font-titulo text-lg font-semibold">Dados do cargo</h2>
        <FormAcao acao={salvarCargo} botao="Salvar cargo">
          <input type="hidden" name="id" value={id} />
          <div className="grid gap-3 sm:grid-cols-2">
            <CampoAdmin rotulo="Nome" nome="nome" valor={cargo.nome} obrigatorio />
            <CampoAdmin rotulo="Escolaridade exigida" nome="escolaridade" valor={cargo.escolaridade} />
            <SelecaoAdmin
              rotulo="Basta ensino médio?"
              nome="so_ensino_medio"
              valor={cargo.so_ensino_medio ? "sim" : "nao"}
              opcoes={[
                { valor: "sim", rotulo: "Sim" },
                { valor: "nao", rotulo: "Não (mostra o alerta de curso técnico)" },
              ]}
            />
            <CampoAdmin rotulo="Vagas" nome="vagas" tipo="number" valor={cargo.vagas} />
            <CampoAdmin rotulo="Salário (R$)" nome="salario" tipo="number" valor={cargo.salario} />
            <CampoAdmin rotulo="Turno / jornada" nome="turno" valor={cargo.turno} />
            <CampoAdmin rotulo="Questões de conhecimentos gerais" nome="qtd_gerais" tipo="number" valor={cargo.qtd_gerais} />
            <CampoAdmin rotulo="Questões de conhecimentos específicos" nome="qtd_especificas" tipo="number" valor={cargo.qtd_especificas} />
            <CampoAdmin rotulo="Peso dos gerais" nome="peso_gerais" tipo="number" valor={cargo.peso_gerais} />
            <CampoAdmin rotulo="Peso dos específicos" nome="peso_especificas" tipo="number" valor={cargo.peso_especificas} />
            <CampoAdmin rotulo="Nota mínima" nome="nota_minima" tipo="number" valor={cargo.nota_minima} />
          </div>
        </FormAcao>
      </section>

      <FormAcao
        acao={apagarCargo}
        botao="Apagar este cargo"
        variante="perigo"
        confirmar="Apagar este cargo? Os alunos que escolheram este cargo vão precisar escolher outro."
      >
        <input type="hidden" name="id" value={id} />
      </FormAcao>
    </div>
  );
}
