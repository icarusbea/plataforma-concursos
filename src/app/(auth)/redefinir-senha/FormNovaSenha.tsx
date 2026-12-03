"use client";

import { useActionState } from "react";
import { redefinirSenha } from "../actions";
import { BotaoEnviar, Campo, Mensagem } from "@/components/Formulario";

export function FormNovaSenha() {
  const [resposta, acao] = useActionState(redefinirSenha, undefined);

  return (
    <form action={acao} className="space-y-4">
      <Campo rotulo="Nova senha (mínimo 8 caracteres)" nome="senha" tipo="password" autoComplete="new-password" minimo={8} />
      <Campo rotulo="Repita a nova senha" nome="confirmacao" tipo="password" autoComplete="new-password" minimo={8} />
      {resposta?.erro && <Mensagem tipo="erro">{resposta.erro}</Mensagem>}
      <BotaoEnviar texto="Salvar nova senha" />
    </form>
  );
}
