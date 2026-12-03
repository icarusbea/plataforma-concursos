import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { BotaoEnviar } from "@/components/Formulario";
import { exigirUsuario } from "@/lib/usuario";
import { aceitarTermos } from "./actions";

export const metadata: Metadata = { title: "Aceite dos Termos" };

// Quem se cadastrou pelo Google passa por aqui uma única vez.
export default async function PaginaAceitarTermos() {
  const { perfil } = await exigirUsuario();
  if (perfil?.aceite_termos_em) redirect("/painel");

  return (
    <div className="flex min-h-dvh flex-col items-center px-4 py-6">
      <header className="w-full max-w-md">
        <Logo />
      </header>
      <main className="mt-6 w-full max-w-md rounded-card border border-borda bg-superficie p-6 sm:mt-12 sm:p-8">
        <h1 className="font-titulo text-2xl font-semibold">Só mais um passo</h1>
        <p className="mt-1 mb-6 text-texto-suave">
          Para usar a plataforma, leia e aceite nossos termos.
        </p>

        <form action={aceitarTermos} className="space-y-5">
          <label className="flex min-h-11 items-start gap-3 text-sm">
            <input type="checkbox" name="aceite" required className="mt-0.5 h-5 w-5 shrink-0 accent-destaque-forte" />
            <span>
              Li e aceito os{" "}
              <Link href="/termos" target="_blank" className="font-semibold text-destaque-forte underline">
                Termos de Uso
              </Link>{" "}
              e a{" "}
              <Link href="/privacidade" target="_blank" className="font-semibold text-destaque-forte underline">
                Política de Privacidade
              </Link>
              .
            </span>
          </label>
          <BotaoEnviar texto="Continuar" />
        </form>

        <form action="/auth/sair" method="post" className="mt-4 text-center">
          <button type="submit" className="min-h-11 text-sm text-texto-suave underline">
            Sair
          </button>
        </form>
      </main>
    </div>
  );
}
