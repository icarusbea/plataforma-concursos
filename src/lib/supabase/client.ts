import { createBrowserClient } from "@supabase/ssr";

// Conexão com o Supabase para usar DENTRO DO NAVEGADOR (componentes "use client").
// Usa só a chave pública (publishable), que pode aparecer no navegador.
// Quem protege os dados é o RLS no banco.
export function criarClienteNavegador() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
