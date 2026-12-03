// Nome e frases da marca, num lugar só.
// O nome abaixo é PROVISÓRIO: troque aqui quando a marca definitiva estiver pronta.
export const NOME_PRODUTO = "Pétala Concursos";
export const DESCRICAO_PRODUTO =
  "Estude para concursos pelo edital do seu cargo, com cronograma que se replaneja sozinho.";

// O botão "Continuar com Google" só aparece quando a variável
// NEXT_PUBLIC_GOOGLE_ATIVO = sim estiver cadastrada na Vercel
// (depois de configurar o Google no Supabase).
export const GOOGLE_ATIVO = process.env.NEXT_PUBLIC_GOOGLE_ATIVO === "sim";
