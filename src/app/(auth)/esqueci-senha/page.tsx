"use client";

import { useActionState } from "react";
import Link from "next/link";
import { esqueciSenha } from "../actions";
import { BotaoEnviar, Campo, Mensagem } from "@/components/Formulario";

export default function PaginaEsqueciSenha() {
  const [resposta, acao] = useActionState(esqueciSenha, undefined);

  return (
    <>
      <h1 className="font-titulo text-2xl font-semibold">Esqueceu a senha?</h1>
      <p className="mt-1 mb-6 text-texto-suave">
        Sem problema. Digite seu e-mail e enviaremos um link para criar uma nova.
      </p>

      {resposta?.sucesso ? (
        <Mensagem tipo="sucesso">{resposta.sucesso}</Mensagem>
      ) : (
        <form action={acao} className="space-y-4">
          <Campo rotulo="E-mail" nome="email" tipo="email" autoComplete="email" />
          {resposta?.erro && <Mensagem tipo="erro">{resposta.erro}</Mensagem>}
          <BotaoEnviar texto="Enviar link" />
        </form>
      )}

      <p className="mt-6 text-center text-sm">
        <Link href="/entrar" className="inline-flex min-h-11 items-center font-semibold text-destaque-forte underline-offset-4 hover:underline">
          Voltar para entrar
        </Link>
      </p>
    </>
  );
}
