"use client";

import { useState, useTransition } from "react";
import { marcarTopico } from "@/app/(app)/acoes";

// Caixinha redonda para marcar o tópico como concluído.
// Muda na hora (sem esperar o servidor) e desfaz se der erro.
export function BotaoConcluir({
  topicoId,
  concluido,
  titulo,
  grande = false,
}: {
  topicoId: string;
  concluido: boolean;
  titulo: string;
  grande?: boolean;
}) {
  const [marcado, setMarcado] = useState(concluido);
  const [, iniciar] = useTransition();

  function alternar() {
    const novo = !marcado;
    setMarcado(novo);
    iniciar(async () => {
      try {
        const r = await marcarTopico(topicoId, novo);
        if (r?.erro) setMarcado(!novo);
      } catch {
        setMarcado(!novo); // sem internet: desfaz
      }
    });
  }

  if (grande) {
    return (
      <button
        type="button"
        onClick={alternar}
        aria-pressed={marcado}
        className={`flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 font-semibold transition sm:w-auto ${
          marcado ? "border-2 border-verde text-verde" : "bg-destaque-forte text-sobre-destaque"
        }`}
      >
        {marcado ? "✓ Tópico concluído" : "Marcar como concluído"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={alternar}
      role="checkbox"
      aria-checked={marcado}
      aria-label={`${marcado ? "Desmarcar" : "Marcar"} "${titulo}" como concluído`}
      className="flex h-11 w-11 shrink-0 items-center justify-center"
    >
      <span
        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 transition ${
          marcado ? "border-verde bg-verde text-fundo" : "border-nevoa"
        }`}
      >
        {marcado && (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <path d="M5 12l5 5L20 7" />
          </svg>
        )}
      </span>
    </button>
  );
}
