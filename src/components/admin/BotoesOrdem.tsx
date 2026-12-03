"use client";

import { useActionState } from "react";
import type { EstadoAcao } from "@/lib/admin";

// Setinhas ↑ ↓ para mudar a ordem de um item da lista
export function BotoesOrdem({
  acao,
  campos,
  primeiro,
  ultimo,
}: {
  acao: (anterior: EstadoAcao, formData: FormData) => Promise<EstadoAcao>;
  campos: Record<string, string>;
  primeiro: boolean;
  ultimo: boolean;
}) {
  const [estado, enviar, enviando] = useActionState(acao, null);
  const estilo =
    "flex h-9 w-9 items-center justify-center rounded-lg border border-borda text-sm hover:border-destaque disabled:opacity-30";

  return (
    <form action={enviar} className="flex shrink-0 flex-col gap-1">
      {Object.entries(campos).map(([nome, valor]) => (
        <input key={nome} type="hidden" name={nome} value={valor} />
      ))}
      <button type="submit" name="direcao" value="cima" disabled={primeiro || enviando} className={estilo} aria-label="Subir">
        ↑
      </button>
      <button type="submit" name="direcao" value="baixo" disabled={ultimo || enviando} className={estilo} aria-label="Descer">
        ↓
      </button>
      {estado && !estado.ok && <span className="sr-only" role="alert">{estado.mensagem}</span>}
    </form>
  );
}
