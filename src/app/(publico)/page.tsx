import Link from "next/link";
import { Petalas } from "@/components/Petalas";

// Página inicial PROVISÓRIA. A página de vendas completa
// (planos, perguntas frequentes, concursos) chega na Fase 6.
export default function PaginaInicial() {
  return (
    <section className="flex flex-col items-center py-12 text-center sm:py-20">
      <Petalas />
      <p className="rounded-full border border-borda bg-superficie px-4 py-1 text-sm text-texto-suave">
        Governo do Maranhão · Editais 01 e 02/2026
      </p>
      <h1 className="mt-6 max-w-2xl font-titulo text-4xl leading-tight font-semibold sm:text-5xl">
        Estude pelo edital do seu cargo,{" "}
        <span className="text-destaque-forte">sem planilha</span>.
      </h1>
      <p className="mt-4 max-w-xl text-lg text-texto-suave">
        Cronograma que se replaneja sozinho, aulas em texto, flashcards e questões
        no estilo da banca. Tudo no seu celular.
      </p>

      <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:max-w-md sm:flex-row">
        <Link
          href="/cadastro"
          className="flex min-h-12 flex-1 items-center justify-center rounded-xl bg-destaque-forte px-6 font-semibold text-sobre-destaque hover:opacity-90"
        >
          Testar grátis
        </Link>
        <Link
          href="/entrar"
          className="flex min-h-12 flex-1 items-center justify-center rounded-xl border border-borda bg-superficie px-6 font-semibold hover:border-destaque"
        >
          Já tenho conta
        </Link>
      </div>
    </section>
  );
}
