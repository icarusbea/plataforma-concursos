import Link from "next/link";
import { Logo } from "@/components/Logo";
import { NOME_PRODUTO } from "@/lib/marca";

// Moldura das páginas públicas (início, termos, privacidade)
export default function LayoutPublico({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 py-3">
        <Logo />
        <Link
          href="/entrar"
          className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-destaque-forte"
        >
          Entrar
        </Link>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4">{children}</main>

      <footer className="mx-auto flex w-full max-w-5xl flex-wrap items-center gap-x-4 px-4 py-6 text-sm text-texto-suave">
        <span>© {new Date().getFullYear()} {NOME_PRODUTO}</span>
        <Link href="/termos" className="inline-flex min-h-11 items-center underline">
          Termos de Uso
        </Link>
        <Link href="/privacidade" className="inline-flex min-h-11 items-center underline">
          Política de Privacidade
        </Link>
      </footer>
    </div>
  );
}
