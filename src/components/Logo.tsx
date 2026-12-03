import Link from "next/link";
import { NOME_PRODUTO } from "@/lib/marca";

// Pétala desenhada em SVG (ícone da marca)
export function IconePetala({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        d="M12 2C7 7 6 13 12 22C18 13 17 7 12 2Z"
        fill="currentColor"
        opacity="0.9"
      />
      <path d="M12 6V18" stroke="var(--fundo)" strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

// Logo: ícone + nome do produto, levando para a página inicial
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-2 font-titulo text-xl font-semibold"
    >
      <IconePetala className="h-7 w-7 text-destaque" />
      <span>{NOME_PRODUTO}</span>
    </Link>
  );
}
