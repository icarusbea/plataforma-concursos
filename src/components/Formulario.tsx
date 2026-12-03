"use client";

import { useFormStatus } from "react-dom";

// Peças reutilizáveis dos formulários (campos, botões, mensagens).

// Campo de texto com rótulo
export function Campo({
  rotulo,
  nome,
  tipo = "text",
  autoComplete,
  obrigatorio = true,
  minimo,
  valorInicial,
}: {
  rotulo: string;
  nome: string;
  tipo?: string;
  autoComplete?: string;
  obrigatorio?: boolean;
  minimo?: number;
  valorInicial?: string;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium">{rotulo}</span>
      <input
        name={nome}
        type={tipo}
        autoComplete={autoComplete}
        required={obrigatorio}
        minLength={minimo}
        defaultValue={valorInicial}
        className="min-h-12 w-full rounded-xl border border-borda bg-fundo px-4 text-base text-texto placeholder:text-texto-suave focus:border-destaque"
      />
    </label>
  );
}

// Botão principal (rosa). Mostra "Aguarde…" enquanto envia.
export function BotaoEnviar({ texto }: { texto: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-12 w-full rounded-xl bg-destaque-forte px-4 font-semibold text-sobre-destaque transition hover:opacity-90 disabled:opacity-60"
    >
      {pending ? "Aguarde…" : texto}
    </button>
  );
}

// Botão "Continuar com Google"
export function BotaoGoogle() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-borda bg-superficie px-4 font-medium transition hover:border-destaque disabled:opacity-60"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8Z" />
        <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1-3.7 1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.8A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.1a11 11 0 0 0 0 9.8l3.7-2.8Z" />
        <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7.1l3.7 2.8C6.7 7.3 9.1 5.4 12 5.4Z" />
      </svg>
      {pending ? "Abrindo o Google…" : "Continuar com Google"}
    </button>
  );
}

// Caixa de mensagem (erro em vermelho, sucesso em verde)
export function Mensagem({
  tipo,
  children,
}: {
  tipo: "erro" | "sucesso";
  children: React.ReactNode;
}) {
  const cor =
    tipo === "erro" ? "border-erro text-erro" : "border-verde text-verde";
  return (
    <p
      role={tipo === "erro" ? "alert" : "status"}
      className={`rounded-xl border px-4 py-3 text-sm ${cor}`}
    >
      {children}
    </p>
  );
}

// Linha "ou" entre o Google e o formulário
export function Divisor() {
  return (
    <div className="flex items-center gap-3 text-sm text-texto-suave">
      <span className="h-px flex-1 bg-borda" />
      ou
      <span className="h-px flex-1 bg-borda" />
    </div>
  );
}
