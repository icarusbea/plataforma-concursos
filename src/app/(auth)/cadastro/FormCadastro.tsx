"use client";

import { useActionState } from "react";
import Link from "next/link";
import { cadastrar, entrarComGoogle } from "../actions";
import { GOOGLE_ATIVO } from "@/lib/marca";
import { BotaoEnviar, BotaoGoogle, Campo, Divisor, Mensagem } from "@/components/Formulario";

export function FormCadastro() {
  const [resposta, acao] = useActionState(cadastrar, undefined);

  // Depois de cadastrar, mostra só o aviso para abrir o e-mail
  if (resposta?.sucesso) {
    return <Mensagem tipo="sucesso">{resposta.sucesso}</Mensagem>;
  }

  return (
    <div className="space-y-5">
      {GOOGLE_ATIVO && (
        <>
          <form action={entrarComGoogle}>
            <BotaoGoogle />
          </form>
          <p className="-mt-2 text-xs text-texto-suave">
            Com o Google, você aceita os Termos na próxima tela.
          </p>
          <Divisor />
        </>
      )}

      <form action={acao} className="space-y-4">
        <Campo rotulo="Seu nome" nome="nome" autoComplete="name" />
        <Campo rotulo="E-mail" nome="email" tipo="email" autoComplete="email" />
        <Campo rotulo="Senha (mínimo 8 caracteres)" nome="senha" tipo="password" autoComplete="new-password" minimo={8} />

        <label className="flex min-h-11 items-start gap-3 text-sm">
          <input type="checkbox" name="aceite" required className="mt-0.5 h-5 w-5 shrink-0 accent-destaque-forte" />
          <span>
            Li e aceito os{" "}
            <Link href="/termos" target="_blank" className="font-semibold text-destaque-forte underline">
              Termos de Uso
            </Link>{" "}
            e a{" "}
            <Link href="/privacidade" target="_blank" className="font-semibold text-destaque-forte underline">
              Política de Privacidade
            </Link>
            .
          </span>
        </label>

        {resposta?.erro && <Mensagem tipo="erro">{resposta.erro}</Mensagem>}
        <BotaoEnviar texto="Criar minha conta" />
      </form>
    </div>
  );
}
