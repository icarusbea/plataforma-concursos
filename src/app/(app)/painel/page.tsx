import type { Metadata } from "next";
import Link from "next/link";
import { AlertaEscolaridade } from "@/components/AlertaEscolaridade";
import { AnelProgresso } from "@/components/AnelProgresso";
import { DIAS_SEMANA, dataPorExtenso, diasAte, horas } from "@/lib/formatar";
import type { Cargo, Concurso } from "@/lib/tipos";
import { exigirUsuario } from "@/lib/usuario";

export const metadata: Metadata = { title: "Painel" };

type MateriaDoCargo = {
  ordem: number;
  materias: { id: string; nome: string; tipo: "geral" | "especifica"; topicos: { count: number }[] };
};

// Painel do aluno. Nesta Fase 2 mostra o cargo escolhido, a contagem
// até a prova e as matérias. Cronograma, XP e quadro chegam na Fase 3.
export default async function PaginaPainel() {
  const { usuario, perfil, supabase } = await exigirUsuario();
  const primeiroNome = (perfil?.nome || usuario.email || "").split(" ")[0];

  // Concurso, cargo e matérias (com a quantidade de tópicos de cada uma)
  const [{ data: concurso }, { data: cargo }, { data: materiasDoCargo }] = await Promise.all([
    supabase
      .from("concursos")
      .select("id, nome, orgaos, banca, data_prova")
      .eq("id", perfil?.concurso_id)
      .maybeSingle<Concurso>(),
    supabase
      .from("cargos")
      .select("*")
      .eq("id", perfil?.cargo_id)
      .maybeSingle<Cargo>(),
    supabase
      .from("cargo_materias")
      .select("ordem, materias(id, nome, tipo, topicos(count))")
      .eq("cargo_id", perfil?.cargo_id)
      .order("ordem")
      .returns<MateriaDoCargo[]>(),
  ]);

  const materias = (materiasDoCargo ?? []).map((m) => ({
    ...m.materias,
    qtdTopicos: m.materias.topicos[0]?.count ?? 0,
  }));
  const totalTopicos = materias.reduce((soma, m) => soma + m.qtdTopicos, 0);
  const faltam = concurso?.data_prova ? diasAte(concurso.data_prova) : null;
  const dias: number[] = perfil?.dias_estudo ?? [];

  return (
    <div className="space-y-4">
      <h1 className="font-titulo text-2xl font-semibold sm:text-3xl">Olá, {primeiroNome}!</h1>

      {/* Cargo, contagem regressiva e anel de progresso */}
      <section className="flex flex-col items-center gap-4 rounded-card border border-borda bg-superficie p-6 sm:flex-row sm:gap-8">
        <AnelProgresso porcentagem={0} />
        <div className="text-center sm:text-left">
          <p className="text-sm text-texto-suave">{concurso?.nome}</p>
          <h2 className="font-titulo text-xl font-semibold">{cargo?.nome}</h2>
          {faltam !== null && concurso?.data_prova && (
            <p className="mt-2">
              {faltam > 0 ? (
                <>
                  Faltam <strong className="text-destaque-forte">{faltam} dias</strong> para a prova
                </>
              ) : faltam === 0 ? (
                <strong className="text-destaque-forte">A prova é hoje. Boa sorte!</strong>
              ) : (
                "A prova já aconteceu."
              )}
              <span className="block text-sm text-texto-suave">
                {dataPorExtenso(concurso.data_prova)}
                {cargo?.turno && `, ${cargo.turno}`} · Banca {concurso.banca}
              </span>
            </p>
          )}
        </div>
      </section>

      {cargo && !cargo.so_ensino_medio && <AlertaEscolaridade escolaridade={cargo.escolaridade} />}

      {/* Rotina de estudo */}
      <section className="flex items-center justify-between gap-4 rounded-card border border-borda bg-superficie p-5">
        <div>
          <h2 className="font-titulo text-lg font-semibold">Sua rotina</h2>
          <p className="text-sm text-texto-suave">
            {dias.map((d) => DIAS_SEMANA[d]).join(", ")} · {horas(Number(perfil?.horas_dia ?? 0))} por dia
          </p>
        </div>
        <Link
          href="/primeiro-acesso"
          className="inline-flex min-h-11 shrink-0 items-center rounded-xl border border-borda px-3 text-sm font-semibold hover:border-destaque"
        >
          Trocar
        </Link>
      </section>

      {/* Matérias do edital */}
      <section className="rounded-card border border-borda bg-superficie p-5">
        <h2 className="font-titulo text-lg font-semibold">Seu edital</h2>
        <p className="text-sm text-texto-suave">
          {materias.length} matérias · {totalTopicos} tópicos
          {cargo &&
            ` · ${cargo.qtd_gerais} questões gerais + ${cargo.qtd_especificas} específicas · nota mínima ${String(cargo.nota_minima).replace(".", ",")}`}
        </p>
        <ul className="mt-4 divide-y divide-borda">
          {materias.map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0">
                <span className="block font-medium">
                  {m.nome.replace("Conhecimentos Específicos — ", "Específicas: ")}
                </span>
                <span className="text-sm text-texto-suave">{m.qtdTopicos} tópicos</span>
              </span>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                  m.tipo === "geral" ? "bg-fundo text-texto-suave" : "bg-destaque/15 text-destaque-forte"
                }`}
              >
                {m.tipo === "geral"
                  ? `Gerais · peso ${Number(cargo?.peso_gerais ?? 1)}`
                  : `Específicas · peso ${Number(cargo?.peso_especificas ?? 2)}`}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
