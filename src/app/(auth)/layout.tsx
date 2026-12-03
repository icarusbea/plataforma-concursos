import { Logo } from "@/components/Logo";
import { Petalas } from "@/components/Petalas";

// Moldura das telas de entrar, cadastro e senha:
// logo no topo e um card centralizado (pensado primeiro para o celular).
export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col items-center px-4 py-6">
      <Petalas />
      <header className="w-full max-w-md">
        <Logo />
      </header>
      <main className="mt-6 w-full max-w-md rounded-card border border-borda bg-superficie p-6 shadow-sm sm:mt-12 sm:p-8">
        {children}
      </main>
    </div>
  );
}
