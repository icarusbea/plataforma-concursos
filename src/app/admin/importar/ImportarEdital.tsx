"use client";

import { startTransition, useActionState, useState } from "react";
import { FormAcao } from "@/components/admin/FormAcao";
import { analisarEdital, salvarImportacao } from "./acoes";

const estiloCampo = "w-full rounded-xl border border-borda bg-fundo px-3 py-2 text-base focus:border-destaque";

// Passo 1: colar o texto e pedir a sugestão. Passo 2: revisar e salvar.
export function ImportarEdital({
  cargos,
  cargoInicial,
  materiasExistentes,
}: {
  cargos: { id: string; nome: string }[];
  cargoInicial: string;
  materiasExistentes: string[];
}) {
  const [analise, analisar, analisando] = useActionState(analisarEdital, null);
  const [cargoId, setCargoId] = useState(cargoInicial);
  const existentes = new Set(materiasExistentes);

  return (
    <div className="space-y-4">
      <form
        className="space-y-3 rounded-card border border-borda bg-superficie p-4"
        onSubmit={(e) => {
          e.preventDefault();
          const dados = new FormData(e.currentTarget);
          startTransition(() => analisar(dados));
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Cargo que vai receber as matérias</span>
          <select
            value={cargoId}
            onChange={(e) => setCargoId(e.target.value)}
            required
            className={`min-h-11 ${estiloCampo}`}
          >
            <option value="">— escolha —</option>
            {cargos.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nome}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">Conteúdo programático (copie e cole do edital)</span>
          <textarea name="texto" rows={10} className={estiloCampo} />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-medium">…ou o PDF do edital (até 4 MB)</span>
          <input
            name="pdf"
            type="file"
            accept="application/pdf"
            className="block w-full text-sm file:mr-3 file:min-h-11 file:rounded-xl file:border file:border-borda file:bg-fundo file:px-3 file:font-semibold"
          />
        </label>
        <button
          type="submit"
          disabled={analisando}
          className="min-h-11 rounded-xl bg-destaque-forte px-4 text-sm font-semibold text-sobre-destaque disabled:opacity-60"
        >
          {analisando ? "A IA está lendo o edital… (até 3 minutos)" : "✨ Sugerir matérias e tópicos"}
        </button>
        {analise && !analisando && (
          <p role={analise.ok ? "status" : "alert"} className={`text-sm ${analise.ok ? "text-verde" : "text-erro"}`}>
            {analise.mensagem}
          </p>
        )}
      </form>

      {analise?.proposta && !analisando && (
        <FormAcao acao={salvarImportacao} botao="Salvar no cargo" className="space-y-3" aguarde="Salvando…">
          <input type="hidden" name="cargo_id" value={cargoId} />
          <input type="hidden" name="total" value={analise.proposta.length} />
          <h2 className="font-titulo text-lg font-semibold">Revise a sugestão</h2>
          <p className="text-sm text-texto-suave">
            Desmarque o que não quiser, corrija nomes e edite os tópicos (um por linha). Se o nome da matéria já existir,
            ela é reaproveitada e só os tópicos novos são somados.
          </p>
          {analise.proposta.map((m, i) => (
            <fieldset key={i} className="space-y-2 rounded-card border border-borda bg-superficie p-4">
              <label className="flex min-h-11 items-center gap-2 font-semibold">
                <input type="checkbox" name={`m${i}_incluir`} value="sim" defaultChecked className="h-4 w-4 accent-destaque-forte" />
                Incluir esta matéria
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Nome da matéria</span>
                <input name={`m${i}_nome`} defaultValue={m.nome} className={`min-h-11 ${estiloCampo}`} />
                {existentes.has(m.nome) && (
                  <span className="mt-1 block text-xs text-destaque-forte">Já existe: os tópicos serão somados a ela.</span>
                )}
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Tipo</span>
                <select name={`m${i}_tipo`} defaultValue={m.tipo} className={`min-h-11 ${estiloCampo}`}>
                  <option value="geral">Conhecimentos gerais</option>
                  <option value="especifica">Conhecimentos específicos</option>
                </select>
              </label>
              <label className="block">
                <span className="mb-1 block text-sm font-medium">Tópicos ({m.topicos.length})</span>
                <textarea name={`m${i}_topicos`} rows={Math.min(12, m.topicos.length + 1)} defaultValue={m.topicos.join("\n")} className={estiloCampo} />
              </label>
            </fieldset>
          ))}
          {!cargoId && <p className="text-sm text-erro">Escolha o cargo lá em cima antes de salvar.</p>}
        </FormAcao>
      )}
    </div>
  );
}
