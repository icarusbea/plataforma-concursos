import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { NavegacaoCelular, NavegacaoTopo } from "@/components/Navegacao";
import { exigirUsuario } from "@/lib/usuario";

// Moldura da área logada do aluno.
// Confere o login, o aceite dos Termos e se já escolheu concurso e cargo.
export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const { perfil } = await exigirUsuario();

  // Quem entrou pelo Google ainda não marcou a caixa dos Termos
  if (!perfil?.aceite_termos_em) {
    redirect("/aceitar-termos");
  }

  // Primeiro acesso: ainda não escolheu concurso e cargo
  if (!perfil.cargo_id) {
    redirect("/primeiro-acesso");
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-borda bg-fundo/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2">
          <Logo href="/painel" />
          <div className="flex items-center gap-1">
            <NavegacaoTopo />
            {perfil.papel === "admin" && (
              <Link
                href="/admin"
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-destaque-forte"
              >
                Admin
              </Link>
            )}
            <form action="/auth/sair" method="post">
              <button
                type="submit"
                className="min-h-11 rounded-xl px-3 text-sm font-medium text-texto-suave hover:text-texto"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 pt-6 pb-24 sm:pb-10">{children}</main>
      <NavegacaoCelular />
    </div>
  );
}
