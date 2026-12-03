import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Conexão com o Supabase para usar NO SERVIDOR
// (páginas, server actions e rotas de API).
// Lê e grava o login do aluno nos cookies.
export async function criarClienteServidor() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesParaGravar) {
          try {
            cookiesParaGravar.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Páginas não podem gravar cookies (só actions e rotas).
            // Tudo bem: o proxy.ts renova o login a cada acesso.
          }
        },
      },
    },
  );
}
