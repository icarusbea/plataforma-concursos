import type { Metadata } from "next";
import Link from "next/link";
import { FormCadastro } from "./FormCadastro";

export const metadata: Metadata = { title: "Criar conta" };

export default function PaginaCadastro() {
  return (
    <>
      <h1 className="font-titulo text-2xl font-semibold">Crie sua conta</h1>
      <p className="mt-1 mb-6 text-texto-suave">
        Estude pelo edital do seu cargo, no seu ritmo.
      </p>

      <FormCadastro />

      <p className="mt-6 text-center text-sm text-texto-suave">
        Já tem conta?{" "}
        <Link href="/entrar" className="inline-flex min-h-11 items-center font-semibold text-destaque-forte underline-offset-4 hover:underline">
          Entrar
        </Link>
      </p>
    </>
  );
}
