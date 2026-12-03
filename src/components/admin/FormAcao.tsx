"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";
import type { EstadoAcao } from "@/lib/admin";

// Formulário do painel admin: envia para uma ação do servidor
// e mostra a resposta ("Salvo!" ou o erro) logo abaixo do botão.
export function FormAcao({
  acao,
  botao,
  children,
  confirmar,
  variante = "principal",
  className = "",
  aguarde = "Aguarde…",
  limparAoSalvar = false,
}: {
  acao: (anterior: EstadoAcao, formData: FormData) => Promise<EstadoAcao>;
  botao: string;
  children?: React.ReactNode;
  confirmar?: string; // pergunta "Tem certeza?" antes de enviar
  variante?: "principal" | "secundario" | "perigo";
  className?: string;
  aguarde?: string;
  limparAoSalvar?: boolean; // esvazia os campos depois de criar um item novo
}) {
  const [estado, enviar, enviando] = useActionState(acao, null);
  const formRef = useRef<HTMLFormElement>(null);

  // Só esvazia o formulário quando deu certo (se der erro, o texto digitado fica)
  useEffect(() => {
    if (limparAoSalvar && estado?.ok) formRef.current?.reset();
  }, [estado, limparAoSalvar]);

  const estilos = {
    principal: "bg-destaque-forte text-sobre-destaque hover:opacity-90",
    secundario: "border border-borda bg-superficie hover:border-destaque",
    perigo: "border border-erro text-erro hover:bg-erro/10",
  };

  return (
    <form
      ref={formRef}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        if (confirmar && !window.confirm(confirmar)) return;
        const dados = new FormData(e.currentTarget);
        startTransition(() => enviar(dados));
      }}
    >
      {children}
      <button
        type="submit"
        disabled={enviando}
        className={`mt-2 min-h-11 rounded-xl px-4 text-sm font-semibold transition disabled:opacity-60 ${estilos[variante]}`}
      >
        {enviando ? aguarde : botao}
      </button>
      {estado && !enviando && (
        <p role={estado.ok ? "status" : "alert"} className={`mt-2 text-sm ${estado.ok ? "text-verde" : "text-erro"}`}>
          {estado.mensagem}
        </p>
      )}
    </form>
  );
}

// Campos simples, com o mesmo visual em todo o painel
const estiloCampo =
  "w-full rounded-xl border border-borda bg-fundo px-3 py-2 text-base text-texto focus:border-destaque";

export function CampoAdmin({
  rotulo,
  nome,
  valor,
  tipo = "text",
  obrigatorio = false,
  dica,
}: {
  rotulo: string;
  nome: string;
  valor?: string | number | null;
  tipo?: string;
  obrigatorio?: boolean;
  dica?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{rotulo}</span>
      <input
        name={nome}
        type={tipo}
        step={tipo === "number" ? "any" : undefined}
        required={obrigatorio}
        defaultValue={valor ?? ""}
        className={`min-h-11 ${estiloCampo}`}
      />
      {dica && <span className="mt-1 block text-xs text-texto-suave">{dica}</span>}
    </label>
  );
}

export function AreaAdmin({
  rotulo,
  nome,
  valor,
  linhas = 4,
  obrigatorio = false,
}: {
  rotulo: string;
  nome: string;
  valor?: string | null;
  linhas?: number;
  obrigatorio?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{rotulo}</span>
      <textarea name={nome} rows={linhas} required={obrigatorio} defaultValue={valor ?? ""} className={estiloCampo} />
    </label>
  );
}

export function SelecaoAdmin({
  rotulo,
  nome,
  valor,
  opcoes,
}: {
  rotulo: string;
  nome: string;
  valor?: string | null;
  opcoes: { valor: string; rotulo: string }[];
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{rotulo}</span>
      <select name={nome} defaultValue={valor ?? opcoes[0]?.valor} className={`min-h-11 ${estiloCampo}`}>
        {opcoes.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
      </select>
    </label>
  );
}

// Selo colorido do status do conteúdo
export function SeloStatus({ status }: { status: string | null | undefined }) {
  const cores: Record<string, string> = {
    publicado: "border-verde text-verde",
    revisado: "border-destaque text-destaque-forte",
    rascunho: "border-borda text-texto-suave",
  };
  const rotulo = status ?? "vazio";
  return (
    <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-semibold ${cores[rotulo] ?? "border-borda text-texto-suave"}`}>
      {rotulo}
    </span>
  );
}
