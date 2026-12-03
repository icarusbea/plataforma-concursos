"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", rotulo: "Início" },
  { href: "/admin/concursos", rotulo: "Concursos" },
  { href: "/admin/importar", rotulo: "Importar edital" },
  { href: "/admin/reportes", rotulo: "Reportes" },
  { href: "/admin/custos", rotulo: "Custos da IA" },
];

// Menu do painel admin. No celular, rola para o lado.
export function MenuAdmin({ reportesAbertos }: { reportesAbertos: number }) {
  const caminho = usePathname();
  const ativo = (href: string) =>
    href === "/admin"
      ? caminho === "/admin"
      : caminho.startsWith(href) ||
        (href === "/admin/concursos" && /^\/admin\/(cargos|materias|topicos)/.test(caminho));

  return (
    <nav aria-label="Painel admin" className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={ativo(l.href) ? "page" : undefined}
          className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-borda px-3 text-sm font-medium aria-[current=page]:border-destaque aria-[current=page]:text-destaque-forte"
        >
          {l.rotulo}
          {l.href === "/admin/reportes" && reportesAbertos > 0 && (
            <span className="rounded-full bg-destaque-forte px-1.5 text-xs text-sobre-destaque">{reportesAbertos}</span>
          )}
        </Link>
      ))}
    </nav>
  );
}
