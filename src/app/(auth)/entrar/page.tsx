import type { Metadata } from "next";
import Link from "next/link";
import { FormEntrar } from "./FormEntrar";

export const metadata: Metadata = { title: "Entrar" };

// Mensagens para erros que chegam pelo endereço (ex.: link do e-mail vencido)
const ERROS: Record<string, string> = {
  link: "Esse link expirou ou já foi usado. Entre com sua senha ou peça um novo link.",
  google: "Não foi possível entrar com o Google. Tente de novo.",
};

export default async function PaginaEntrar({
  searchParams,
}: {
  searchParams: Promise<{ erro?: string }>;
}) {
  const { erro } = await searchParams;

  return (
    <>
      <h1 className="font-titulo text-2xl font-semibold">Que bom te ver de novo</h1>
      <p className="mt-1 mb-6 text-texto-suave">Entre para continuar seus estudos.</p>

      <FormEntrar erroInicial={erro ? ERROS[erro] : undefined} />

      <p className="mt-6 text-center text-sm text-texto-suave">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="inline-flex min-h-11 items-center font-semibold text-destaque-forte underline-offset-4 hover:underline">
          Criar conta
        </Link>
      </p>
    </>
  );
}
