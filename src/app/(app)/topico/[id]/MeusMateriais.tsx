"use client";

import { useActionState, useState, useTransition } from "react";
import { BotaoEnviar, Mensagem } from "@/components/Formulario";
import { apagarMeuMaterial, salvarMeuMaterial } from "../../acoes";

type Item = { id: string; titulo: string; url: string | null; nota: string | null };

// "Meus materiais": links e anotações que o próprio aluno salva no tópico
export function MeusMateriais({ topicoId, itens }: { topicoId: string; itens: Item[] }) {
  const [abrirForm, setAbrirForm] = useState(false);
  const [, iniciar] = useTransition();

  // Salva e, se der certo, fecha o formulário
  const [resposta, acao] = useActionState(
    async (anterior: Awaited<ReturnType<typeof salvarMeuMaterial>> | undefined, formData: FormData) => {
      const r = await salvarMeuMaterial(anterior, formData);
      if (r.ok) setAbrirForm(false);
      return r;
    },
    undefined,
  );

  return (
    <div className="space-y-3">
      {itens.length === 0 && <p className="text-sm text-texto-suave">Você ainda não salvou nada aqui.</p>}
      <ul className="space-y-2">
        {itens.map((m) => (
          <li key={m.id} className="rounded-xl border border-borda bg-fundo p-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                {m.url ? (
                  <a href={m.url} target="_blank" rel="noopener noreferrer" className="font-medium break-words text-destaque-forte underline">
                    {m.titulo}
                  </a>
                ) : (
                  <p className="font-medium">{m.titulo}</p>
                )}
                {m.nota && <p className="mt-1 text-sm whitespace-pre-line text-texto-suave">{m.nota}</p>}
              </div>
              <button
                type="button"
                onClick={() => iniciar(() => apagarMeuMaterial(m.id, topicoId))}
                className="min-h-11 shrink-0 px-2 text-sm text-texto-suave underline"
                aria-label={`Apagar ${m.titulo}`}
              >
                Apagar
              </button>
            </div>
          </li>
        ))}
      </ul>

      {abrirForm ? (
        <form action={acao} className="space-y-3 rounded-xl border border-borda p-3">
          <input type="hidden" name="topico_id" value={topicoId} />
          <label className="block text-sm font-medium">
            Título
            <input name="titulo" required maxLength={200} className="mt-1 min-h-12 w-full rounded-xl border border-borda bg-fundo px-3 text-base" />
          </label>
          <label className="block text-sm font-medium">
            Link (opcional)
            <input name="url" type="url" placeholder="https://" className="mt-1 min-h-12 w-full rounded-xl border border-borda bg-fundo px-3 text-base" />
          </label>
          <label className="block text-sm font-medium">
            Anotação (opcional)
            <textarea name="nota" rows={3} maxLength={5000} className="mt-1 w-full rounded-xl border border-borda bg-fundo p-3 text-base" />
          </label>
          {resposta?.erro && <Mensagem tipo="erro">{resposta.erro}</Mensagem>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setAbrirForm(false)} className="min-h-12 flex-1 rounded-xl border border-borda font-semibold">
              Cancelar
            </button>
            <div className="flex-1">
              <BotaoEnviar texto="Salvar" />
            </div>
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setAbrirForm(true)}
          className="min-h-12 w-full rounded-xl border-2 border-dashed border-borda font-semibold text-texto-suave hover:border-destaque"
        >
          + Adicionar link ou anotação
        </button>
      )}
    </div>
  );
}
