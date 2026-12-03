import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { criarClienteServidor } from "@/lib/supabase/server";

// Esta rota recebe o aluno quando ele:
//  - toca no link do e-mail de confirmação de cadastro
//  - toca no link do e-mail de "esqueci minha senha"
//  - volta do login com Google
// Ela confirma o login e manda o aluno para a página certa.
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const tipo = params.get("type") as EmailOtpType | null;

  // Só aceita destinos dentro do próprio site
  const nextParam = params.get("next") ?? "/painel";
  const destino =
    nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/painel";

  const supabase = await criarClienteServidor();
  let deuCerto = false;

  if (tokenHash && tipo) {
    // Link de e-mail (modelo recomendado no README)
    const { error } = await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash });
    deuCerto = !error;
  } else if (code) {
    // Volta do Google (ou link de e-mail no modelo padrão do Supabase)
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    deuCerto = !error;
  }

  if (deuCerto) {
    return NextResponse.redirect(new URL(destino, request.url));
  }
  return NextResponse.redirect(new URL("/entrar?erro=link", request.url));
}
