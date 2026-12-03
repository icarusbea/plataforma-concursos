import type { Metadata } from "next";

export const metadata: Metadata = { title: "Política de Privacidade" };

// TEXTO PROVISÓRIO. A versão final é escrita na Fase 6 (Lançamento)
// e deve ser revisada por um advogado antes de vender.
export default function PaginaPrivacidade() {
  return (
    <article className="max-w-2xl space-y-4 py-8">
      <h1 className="font-titulo text-3xl font-semibold">Política de Privacidade</h1>
      <p className="rounded-xl border border-borda bg-superficie p-4 text-sm text-texto-suave">
        Versão provisória, em construção. O texto definitivo será publicado antes do
        lançamento.
      </p>
      <p>
        Coletamos seu nome, e-mail, o concurso e o cargo escolhidos, seu progresso e
        suas respostas, para prestar o serviço (LGPD, art. 7º, V). Os dados de cartão
        ficam só com o provedor de pagamento.
      </p>
      <p>
        Você pode ver, exportar e excluir seus dados pelo seu perfil. Usamos serviços
        como Supabase, Vercel e Anthropic, com servidores fora do Brasil.
      </p>
    </article>
  );
}
