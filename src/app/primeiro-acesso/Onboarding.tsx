"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { AlertaEscolaridade } from "@/components/AlertaEscolaridade";
import { BotaoEnviar, Mensagem } from "@/components/Formulario";
import { DIAS_SEMANA, dataPorExtenso, dinheiro, horas as formatarHoras } from "@/lib/formatar";
import type { Cargo, Concurso } from "@/lib/tipos";
import { salvarPrimeiroAcesso } from "./actions";

// Opções de horas por dia
const OPCOES_HORAS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8];

// Estilo dos cartões que funcionam como opção (fica rosa quando marcado)
const CARTAO_OPCAO =
  "block cursor-pointer rounded-card border-2 border-borda bg-superficie p-4 transition has-checked:border-destaque-forte has-focus-visible:outline-3 has-focus-visible:outline-destaque";

type Props = {
  concursos: Concurso[];
  cargos: Cargo[];
  inicial: { concursoId: string; cargoId: string; dias: number[]; horas: number };
  jaEscolheu: boolean;
};

// Assistente em 3 passos: 1) concurso  2) cargo  3) rotina de estudo
export function Onboarding({ concursos, cargos, inicial, jaEscolheu }: Props) {
  const [passo, setPasso] = useState(1);
  const [concursoId, setConcursoId] = useState(inicial.concursoId);
  const [cargoId, setCargoId] = useState(inicial.cargoId);
  const [dias, setDias] = useState<number[]>(inicial.dias);
  const [horasDia, setHorasDia] = useState(inicial.horas);
  const [resposta, acao] = useActionState(salvarPrimeiroAcesso, undefined);

  const cargosDoConcurso = cargos.filter((c) => c.concurso_id === concursoId);
  const cargoEscolhido = cargos.find((c) => c.id === cargoId);

  function escolherConcurso(id: string) {
    setConcursoId(id);
    // Trocou de concurso: o cargo antigo não vale mais
    if (cargoEscolhido?.concurso_id !== id) setCargoId("");
  }

  function alternarDia(dia: number) {
    setDias((atual) =>
      atual.includes(dia) ? atual.filter((d) => d !== dia) : [...atual, dia].sort(),
    );
  }

  const titulos = ["Qual concurso você vai prestar?", "Qual é o seu cargo?", "Como é a sua rotina?"];

  return (
    <form action={acao} className="space-y-5">
      {/* Valores que vão para o servidor ao salvar */}
      <input type="hidden" name="cargo_id" value={cargoId} />
      <input type="hidden" name="horas" value={horasDia} />
      {dias.map((d) => (
        <input key={d} type="hidden" name="dias" value={d} />
      ))}

      {/* Barra de passos */}
      <div>
        <p className="text-sm text-texto-suave">
          {jaEscolheu ? "Trocar concurso ou cargo · " : ""}Passo {passo} de 3
        </p>
        <div className="mt-2 flex gap-2" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={`h-1.5 flex-1 rounded-full ${n <= passo ? "bg-destaque" : "bg-borda"}`}
            />
          ))}
        </div>
        <h1 className="mt-4 font-titulo text-2xl font-semibold">{titulos[passo - 1]}</h1>
      </div>

      {/* PASSO 1: concurso */}
      {passo === 1 && (
        <fieldset className="space-y-3">
          <legend className="sr-only">Concurso</legend>
          {concursos.length === 0 && (
            <Mensagem tipo="erro">Nenhum concurso disponível no momento.</Mensagem>
          )}
          {concursos.map((c) => (
            <label key={c.id} className={CARTAO_OPCAO}>
              <input
                type="radio"
                name="concurso"
                className="sr-only"
                checked={concursoId === c.id}
                onChange={() => escolherConcurso(c.id)}
              />
              <span className="block font-semibold">{c.nome}</span>
              <span className="mt-1 block text-sm text-texto-suave">
                {c.orgaos} · Banca {c.banca}
                {c.data_prova && ` · Prova em ${dataPorExtenso(c.data_prova)}`}
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {/* PASSO 2: cargo */}
      {passo === 2 && (
        <fieldset className="space-y-3">
          <legend className="sr-only">Cargo</legend>
          {cargosDoConcurso.map((c) => (
            <label key={c.id} className={CARTAO_OPCAO}>
              <input
                type="radio"
                name="cargo"
                className="sr-only"
                checked={cargoId === c.id}
                onChange={() => setCargoId(c.id)}
              />
              <span className="block font-semibold">{c.nome}</span>
              <span className="mt-1 block text-sm text-texto-suave">
                {c.vagas} {c.vagas === 1 ? "vaga" : "vagas"}
                {c.salario != null && ` · ${dinheiro(c.salario)}`}
                {c.turno && ` · prova à ${c.turno}`}
              </span>
              <span className="mt-1 block text-sm">
                {c.so_ensino_medio ? "✓ Ensino médio completo" : `Exige: ${c.escolaridade}`}
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {/* Alerta de escolaridade do cargo escolhido */}
      {passo >= 2 && cargoEscolhido && !cargoEscolhido.so_ensino_medio && (
        <AlertaEscolaridade escolaridade={cargoEscolhido.escolaridade} />
      )}

      {/* PASSO 3: dias e horas */}
      {passo === 3 && (
        <div className="space-y-6">
          <fieldset>
            <legend className="mb-2 font-medium">Em quais dias você vai estudar?</legend>
            <div className="grid grid-cols-7 gap-1.5">
              {DIAS_SEMANA.map((nome, dia) => (
                <label
                  key={dia}
                  className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border-2 border-borda bg-superficie text-sm font-medium has-checked:border-destaque-forte has-checked:bg-destaque-forte has-checked:text-sobre-destaque has-focus-visible:outline-3 has-focus-visible:outline-destaque"
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={dias.includes(dia)}
                    onChange={() => alternarDia(dia)}
                  />
                  {nome}
                </label>
              ))}
            </div>
          </fieldset>

          <label className="block">
            <span className="mb-2 block font-medium">Quantas horas por dia?</span>
            <select
              value={horasDia}
              onChange={(e) => setHorasDia(Number(e.target.value))}
              className="min-h-12 w-full rounded-xl border border-borda bg-superficie px-4 text-base"
            >
              {OPCOES_HORAS.map((h) => (
                <option key={h} value={h}>
                  {formatarHoras(h)} por dia
                </option>
              ))}
            </select>
          </label>

          <p className="rounded-xl bg-superficie px-4 py-3 text-sm text-texto-suave">
            Total: <strong className="text-texto">{formatarHoras(dias.length * horasDia)}</strong>{" "}
            por semana. Você pode mudar isso quando quiser.
          </p>
        </div>
      )}

      {resposta?.erro && <Mensagem tipo="erro">{resposta.erro}</Mensagem>}

      {/* Botões de navegação */}
      <div className="flex gap-3">
        {passo > 1 && (
          <button
            type="button"
            onClick={() => setPasso(passo - 1)}
            className="min-h-12 flex-1 rounded-xl border border-borda bg-superficie px-4 font-semibold"
          >
            Voltar
          </button>
        )}
        {passo < 3 ? (
          <button
            type="button"
            disabled={passo === 1 ? !concursoId : !cargoId}
            onClick={() => setPasso(passo + 1)}
            className="min-h-12 flex-1 rounded-xl bg-destaque-forte px-4 font-semibold text-sobre-destaque disabled:opacity-50"
          >
            Continuar
          </button>
        ) : (
          <div className="flex-1">
            <BotaoEnviar texto={jaEscolheu ? "Salvar" : "Começar"} />
          </div>
        )}
      </div>

      {jaEscolheu && (
        <p className="text-center">
          <Link href="/painel" className="inline-flex min-h-11 items-center text-sm text-texto-suave underline">
            Cancelar e voltar ao painel
          </Link>
        </p>
      )}
    </form>
  );
}
