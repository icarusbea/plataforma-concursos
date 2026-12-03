"use client";

import { useActionState } from "react";
import Link from "next/link";
import { entrar, entrarComGoogle } from "../actions";
import { GOOGLE_ATIVO } from "@/lib/marca";
import { BotaoEnviar, BotaoGoogle, Campo, Divisor, Mensagem } from "@/components/Formulario";

export function FormEntrar({ erroInicial }: { erroInicial?: string }) {
  const [resposta, acao] = useActionState(entrar, undefined);
  const erro = resposta?.erro ?? erroInicial;

  return (
    <div className="space-y-5">
      {GOOGLE_ATIVO && (
        <>
          <form action={entrarComGoogle}>
            <BotaoGoogle />
          </form>
          <Divisor />
        </>
      )}

      <form action={acao} className="space-y-4">
        <Campo rotulo="E-mail" nome="email" tipo="email" autoComplete="email" />
        <Campo rotulo="Senha" nome="senha" tipo="password" autoComplete="current-password" />

        <div className="text-right">
          <Link
            href="/esqueci-senha"
            className="inline-flex min-h-11 items-center text-sm font-medium text-destaque-forte underline-offset-4 hover:underline"
          >
            Esqueci minha senha
          </Link>
        </div>

        {erro && <Mensagem tipo="erro">{erro}</Mensagem>}
        <BotaoEnviar texto="Entrar" />
      </form>
    </div>
  );
}
