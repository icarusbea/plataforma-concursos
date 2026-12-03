import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Páginas que só quem está logado pode abrir.
const ROTAS_PROTEGIDAS = ["/painel", "/materias", "/topico", "/admin", "/aceitar-termos", "/primeiro-acesso"];

// Páginas de login/cadastro: quem já está logado vai direto pro painel.
const ROTAS_DE_ENTRADA = ["/entrar", "/cadastro"];

function comecaCom(caminho: string, lista: string[]) {
  return lista.some((r) => caminho === r || caminho.startsWith(r + "/"));
}

// Roda antes de cada página: renova o login do aluno (se estiver vencendo)
// e redireciona conforme a pessoa esteja logada ou não.
export async function atualizarSessao(request: NextRequest) {
  let resposta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesParaGravar, headers) {
          cookiesParaGravar.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          resposta = NextResponse.next({ request });
          cookiesParaGravar.forEach(({ name, value, options }) =>
            resposta.cookies.set(name, value, options),
          );
          // Evita que a Vercel guarde em cache uma página com o login de alguém
          Object.entries(headers).forEach(([chave, valor]) =>
            resposta.headers.set(chave, valor),
          );
        },
      },
    },
  );

  // Importante: não colocar nada entre criar o cliente e esta linha.
  const { data } = await supabase.auth.getClaims();
  const logado = Boolean(data?.claims);
  const caminho = request.nextUrl.pathname;

  // Manda para outra página sem perder os cookies de login renovados
  function redirecionar(destino: string) {
    const url = request.nextUrl.clone();
    url.pathname = destino;
    url.search = "";
    const redirecionamento = NextResponse.redirect(url);
    resposta.cookies.getAll().forEach((c) => redirecionamento.cookies.set(c));
    return redirecionamento;
  }

  if (!logado && comecaCom(caminho, ROTAS_PROTEGIDAS)) {
    return redirecionar("/entrar");
  }

  if (logado && comecaCom(caminho, ROTAS_DE_ENTRADA)) {
    return redirecionar("/painel");
  }

  return resposta;
}
