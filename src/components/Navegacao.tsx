"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/painel", rotulo: "Início", icone: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { href: "/materias", rotulo: "Matérias", icone: "M4 4h5v16H4zM10 4h5v10h-5zM16 4h4v13h-4z" },
];

function ativo(caminho: string, href: string) {
  return caminho === href || (href === "/materias" && caminho.startsWith("/topico"));
}

// Menu no topo (computador)
export function NavegacaoTopo() {
  const caminho = usePathname();
  return (
    <nav className="hidden gap-1 sm:flex" aria-label="Principal">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={ativo(caminho, l.href) ? "page" : undefined}
          className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-medium text-texto-suave hover:text-texto aria-[current=page]:text-destaque-forte"
        >
          {l.rotulo}
        </Link>
      ))}
    </nav>
  );
}

// Barra de abas fixa embaixo (celular), como num aplicativo
export function NavegacaoCelular() {
  const caminho = usePathname();
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-borda bg-fundo/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
    >
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={ativo(caminho, l.href) ? "page" : undefined}
          className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs font-medium text-texto-suave aria-[current=page]:text-destaque-forte"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
            <path d={l.icone} />
          </svg>
          {l.rotulo}
        </Link>
      ))}
    </nav>
  );
}
