import type { Metadata } from "next";

export const metadata: Metadata = { title: "Termos de Uso" };

// TEXTO PROVISÓRIO. A versão final é escrita na Fase 6 (Lançamento)
// e deve ser revisada por um advogado antes de vender.
export default function PaginaTermos() {
  return (
    <article className="max-w-2xl space-y-4 py-8">
      <h1 className="font-titulo text-3xl font-semibold">Termos de Uso</h1>
      <p className="rounded-xl border border-borda bg-superficie p-4 text-sm text-texto-suave">
        Versão provisória, em construção. O texto definitivo será publicado antes do
        lançamento.
      </p>
      <p>
        A plataforma oferece conteúdo de estudo organizado pelo edital do concurso
        escolhido. Parte do conteúdo (aulas, flashcards e questões) é gerada com
        inteligência artificial e revisada antes de ser publicada. Se encontrar um erro,
        use o botão “reportar erro”.
      </p>
      <p>
        As questões são inéditas, no estilo da banca, e não têm vínculo com a banca
        organizadora nem com os órgãos do concurso.
      </p>
    </article>
  );
}
