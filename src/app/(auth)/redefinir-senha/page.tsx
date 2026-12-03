import type { Metadata } from "next";
import Link from "next/link";
import { criarClienteServidor } from "@/lib/supabase/server";
import { Mensagem } from "@/components/Formulario";
import { FormNovaSenha } from "./FormNovaSenha";

export const metadata: Metadata = { title: "Nova senha" };

// O aluno chega aqui pelo link do e-mail de "esqueci minha senha".
// O link já faz o login; aqui ele só escolhe a senha nova.
export default async function PaginaRedefinirSenha() {
  const supabase = await criarClienteServidor();
  const { data } = await supabase.auth.getUser();

  return (
    <>
      <h1 className="font-titulo text-2xl font-semibold">Crie uma nova senha</h1>

      {data.user ? (
        <>
          <p className="mt-1 mb-6 text-texto-suave">Para a conta {data.user.email}.</p>
          <FormNovaSenha />
        </>
      ) : (
        <div className="mt-4 space-y-4">
          <Mensagem tipo="erro">
            Esse link expirou ou já foi usado. Peça um novo para continuar.
          </Mensagem>
          <Link href="/esqueci-senha" className="inline-flex min-h-11 items-center font-semibold text-destaque-forte underline">
            Pedir novo link
          </Link>
        </div>
      )}
    </>
  );
}
