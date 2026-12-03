import type { Metadata } from "next";
import Link from "next/link";
import { BotaoConcluir } from "@/components/BotaoConcluir";
import { carregarEdital, nomeCurto } from "@/lib/estudo";
import type { Cargo } from "@/lib/tipos";
import { exigirUsuario } from "@/lib/usuario";

export const metadata: Metadata = { title: "Matérias" };

// Quadro de matérias (estilo Trello): uma coluna por matéria.
// No celular, as colunas deslizam para o lado.
export default async function PaginaMaterias() {
  const { perfil, supabase } = await exigirUsuario();
  const { data: cargo } = await supabase
    .from("cargos")
    .select("*")
    .eq("id", perfil?.cargo_id)
    .single<Cargo>();
  if (!cargo) return null;

  const edital = await carregarEdital(supabase, cargo);

  return (
    <div>
      <div className="mb-4">
        <h1 className="font-titulo text-2xl font-semibold sm:text-3xl">Matérias do edital</h1>
        <p className="text-sm text-texto-suave">
          {cargo.nome} · {edital.feitos} de {edital.total} tópicos concluídos
        </p>
      </div>

      <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-4">
        {edital.materias.map((m) => {
          const feitos = m.topicos.filter((t) => t.concluido).length;
          const pct = m.topicos.length ? Math.round((feitos / m.topicos.length) * 100) : 0;
          return (
            <section
              key={m.id}
              aria-label={m.nome}
              className="w-[85vw] max-w-sm shrink-0 snap-start rounded-card border border-borda bg-superficie p-4 sm:w-80"
            >
              <header className="mb-2">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-titulo text-lg leading-tight font-semibold">{nomeCurto(m.nome)}</h2>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      m.tipo === "geral" ? "bg-fundo text-texto-suave" : "bg-destaque/15 text-destaque-forte"
                    }`}
                  >
                    Peso {m.peso}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-texto-suave">
                  <div
                    className="h-2 flex-1 overflow-hidden rounded-full bg-fundo"
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Progresso em ${nomeCurto(m.nome)}`}
                  >
                    <div className="h-full rounded-full bg-verde" style={{ width: `${pct}%` }} />
                  </div>
                  {feitos}/{m.topicos.length}
                </div>
              </header>

              <ul className="divide-y divide-borda">
                {m.topicos.map((t) => (
                  <li key={t.id} className="flex items-center gap-1">
                    <BotaoConcluir topicoId={t.id} concluido={t.concluido} titulo={t.titulo} />
                    <Link
                      href={`/topico/${t.id}`}
                      className={`min-h-11 flex-1 py-2.5 text-sm leading-snug hover:text-destaque-forte ${
                        t.concluido ? "text-texto-suave line-through decoration-nevoa" : ""
                      }`}
                    >
                      {t.titulo}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
