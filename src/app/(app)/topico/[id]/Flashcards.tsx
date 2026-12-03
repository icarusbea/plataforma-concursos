"use client";

import { useState, useTransition } from "react";
import { avaliarFlashcard } from "../../acoes";

type Cartao = { id: string; frente: string; verso: string; pendente: boolean };

// Flashcards com repetição espaçada simples:
// "errei" volta amanhã; "difícil" volta em poucos dias; "fácil" demora mais.
export function Flashcards({ cartoes }: { cartoes: Cartao[] }) {
  const pendentesIniciais = cartoes.filter((c) => c.pendente);
  const [fila, setFila] = useState<Cartao[]>(pendentesIniciais);
  const [virado, setVirado] = useState(false);
  const [revisados, setRevisados] = useState(0);
  const [, iniciar] = useTransition();

  const atual = fila[0];

  function avaliar(nota: "errei" | "dificil" | "facil") {
    if (!atual) return;
    iniciar(async () => {
      try {
        await avaliarFlashcard(atual.id, nota);
      } catch {
        // sem internet: o cartão só volta a aparecer na próxima visita
      }
    });
    setRevisados((n) => n + 1);
    setVirado(false);
    setFila((f) => f.slice(1));
  }

  if (!atual) {
    return (
      <div className="space-y-4 text-center">
        <p className="text-4xl" aria-hidden="true">🌸</p>
        <p className="font-semibold">
          {revisados > 0 ? `Você revisou ${revisados} ${revisados === 1 ? "cartão" : "cartões"}!` : "Tudo revisado por hoje!"}
        </p>
        <p className="text-sm text-texto-suave">Os cartões voltam na data certa para você não esquecer.</p>
        <button
          type="button"
          onClick={() => setFila(cartoes)}
          className="min-h-11 rounded-xl border border-borda px-4 text-sm font-semibold hover:border-destaque"
        >
          Revisar todos mesmo assim
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-texto-suave">
        {fila.length} {fila.length === 1 ? "cartão" : "cartões"} para revisar
      </p>

      <button
        type="button"
        onClick={() => setVirado(!virado)}
        aria-label={virado ? "Ver a pergunta" : "Ver a resposta"}
        className="flex min-h-56 w-full flex-col items-center justify-center rounded-card border-2 border-borda bg-fundo p-6 text-center transition hover:border-destaque"
      >
        <span className="mb-3 text-xs font-semibold tracking-wide text-texto-suave uppercase">
          {virado ? "Resposta" : "Pergunta"}
        </span>
        <span className={virado ? "text-base" : "font-titulo text-xl font-semibold"}>
          {virado ? atual.verso : atual.frente}
        </span>
        {!virado && <span className="mt-4 text-xs text-texto-suave">Toque para virar</span>}
      </button>

      {virado && (
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => avaliar("errei")} className="min-h-12 rounded-xl border-2 border-erro font-semibold text-erro">
            Errei
          </button>
          <button type="button" onClick={() => avaliar("dificil")} className="min-h-12 rounded-xl border-2 border-nevoa font-semibold">
            Difícil
          </button>
          <button type="button" onClick={() => avaliar("facil")} className="min-h-12 rounded-xl border-2 border-verde font-semibold text-verde">
            Fácil
          </button>
        </div>
      )}
    </div>
  );
}
