import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { exigirUsuario } from "@/lib/usuario";

// Moldura da área logada do aluno.
// Confere o login e se o aluno já aceitou os Termos.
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
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2">
          <Logo href="/painel" />
          <form action="/auth/sair" method="post">
            <button
              type="submit"
              className="min-h-11 rounded-xl px-3 text-sm font-medium text-texto-suave hover:text-texto"
            >
              Sair
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
    </div>
  );
}
