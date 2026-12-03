"use client";

import { useState, useTransition } from "react";
import { reportarErro, responderQuestao } from "../../acoes";

type Questao = {
  id: string;
  enunciado: string;
  alternativas: string[];
  correta: string;
  explicacao: string;
};

const LETRAS = ["A", "B", "C", "D", "E"];

// Questões uma por vez: escolher, responder, ver o gabarito comentado.
export function Questoes({
  questoes,
  acertosAntes,
  respondidasAntes,
}: {
  questoes: Questao[];
  acertosAntes: number;
  respondidasAntes: number;
}) {
  const [indice, setIndice] = useState(0);
  const [escolha, setEscolha] = useState<string | null>(null);
  const [respondida, setRespondida] = useState(false);
  const [placar, setPlacar] = useState({ acertos: acertosAntes, total: respondidasAntes });
  const [reportando, setReportando] = useState(false);
  const [mensagemReporte, setMensagemReporte] = useState("");
  const [avisoReporte, setAvisoReporte] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();

  const q = questoes[indice];
  const acertou = escolha === q.correta;

  function responder() {
    if (!escolha) return;
    setRespondida(true);
    setPlacar((p) => ({ acertos: p.acertos + (acertou ? 1 : 0), total: p.total + 1 }));
    iniciar(async () => {
      try {
        await responderQuestao(q.id, escolha);
      } catch {
        // sem internet: o gabarito aparece mesmo assim
      }
    });
  }

  function proxima() {
    setIndice((i) => (i + 1) % questoes.length);
    setEscolha(null);
    setRespondida(false);
    setReportando(false);
    setAvisoReporte(null);
    setMensagemReporte("");
  }

  function enviarReporte() {
    iniciar(async () => {
      try {
        const r = await reportarErro(q.id, mensagemReporte);
        if (r.erro) setAvisoReporte(r.erro);
        else {
          setAvisoReporte("Obrigado pelo aviso! Vamos revisar esta questão.");
          setReportando(false);
        }
      } catch {
        setAvisoReporte("Sem conexão. Tente enviar de novo.");
      }
    });
  }

  function estiloAlternativa(letra: string) {
    if (!respondida) {
      return escolha === letra ? "border-destaque-forte bg-destaque/10" : "border-borda";
    }
    if (letra === q.correta) return "border-verde bg-verde/10";
    if (letra === escolha) return "border-erro bg-erro/10";
    return "border-borda opacity-70";
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-sm text-texto-suave">
        <span>
          Questão {indice + 1} de {questoes.length} · Inédita, estilo FCC
        </span>
        {placar.total > 0 && (
          <span>
            {placar.acertos}/{placar.total} acertos
          </span>
        )}
      </div>

      <p className="leading-relaxed font-medium">{q.enunciado}</p>

      <div className="space-y-2" role="radiogroup" aria-label="Alternativas">
        {q.alternativas.map((texto, i) => {
          const letra = LETRAS[i];
          return (
            <button
              key={letra}
              type="button"
              role="radio"
              aria-checked={escolha === letra}
              disabled={respondida}
              onClick={() => setEscolha(letra)}
              className={`flex min-h-12 w-full items-start gap-3 rounded-xl border-2 px-3 py-2.5 text-left text-sm transition ${estiloAlternativa(letra)}`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-fundo text-xs font-bold">
                {letra}
              </span>
              <span className="pt-0.5">{texto}</span>
            </button>
          );
        })}
      </div>

      {!respondida ? (
        <button
          type="button"
          onClick={responder}
          disabled={!escolha}
          className="min-h-12 w-full rounded-xl bg-destaque-forte px-4 font-semibold text-sobre-destaque disabled:opacity-50"
        >
          Responder
        </button>
      ) : (
        <div className="space-y-3">
          <div role="status" className={`rounded-xl border-2 p-4 ${acertou ? "border-verde" : "border-erro"}`}>
            <p className={`font-semibold ${acertou ? "text-verde" : "text-erro"}`}>
              {acertou ? "Você acertou!" : `Não foi dessa vez. Gabarito: ${q.correta}`}
            </p>
            <p className="mt-2 text-sm leading-relaxed">{q.explicacao}</p>
          </div>

          {avisoReporte && <p className="text-sm text-texto-suave">{avisoReporte}</p>}

          {reportando ? (
            <div className="space-y-2">
              <label className="block text-sm font-medium">
                O que está errado nesta questão?
                <textarea
                  value={mensagemReporte}
                  onChange={(e) => setMensagemReporte(e.target.value)}
                  rows={3}
                  maxLength={1000}
                  className="mt-1 w-full rounded-xl border border-borda bg-fundo p-3 text-base"
                />
              </label>
              <div className="flex gap-2">
                <button type="button" onClick={() => setReportando(false)} className="min-h-11 flex-1 rounded-xl border border-borda text-sm font-semibold">
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={enviarReporte}
                  disabled={enviando}
                  className="min-h-11 flex-1 rounded-xl bg-destaque-forte text-sm font-semibold text-sobre-destaque disabled:opacity-60"
                >
                  Enviar
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setReportando(true)}
                className="min-h-12 rounded-xl border border-borda px-4 text-sm font-semibold text-texto-suave"
              >
                Reportar erro
              </button>
              <button
                type="button"
                onClick={proxima}
                className="min-h-12 flex-1 rounded-xl bg-destaque-forte px-4 font-semibold text-sobre-destaque"
              >
                {questoes.length > 1 ? "Próxima questão" : "Refazer"}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
