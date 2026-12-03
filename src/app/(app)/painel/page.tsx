import type { Metadata } from "next";
import { AnelProgresso } from "@/components/AnelProgresso";
import { exigirUsuario } from "@/lib/usuario";

export const metadata: Metadata = { title: "Painel" };

// Painel do aluno. Nesta Fase 1 é só uma tela de boas-vindas;
// o cronograma, o XP e o quadro de matérias chegam na Fase 3.
export default async function PaginaPainel() {
  const { usuario, perfil } = await exigirUsuario();
  const primeiroNome = (perfil?.nome || usuario.email || "").split(" ")[0];

  return (
    <div className="space-y-4">
      <h1 className="font-titulo text-2xl font-semibold sm:text-3xl">
        Olá, {primeiroNome}!
      </h1>

      <section className="flex flex-col items-center gap-4 rounded-card border border-borda bg-superficie p-6 sm:flex-row sm:gap-8">
        <AnelProgresso porcentagem={0} />
        <div className="text-center sm:text-left">
          <h2 className="font-titulo text-xl font-semibold">Sua jornada começa aqui</h2>
          <p className="mt-1 text-texto-suave">
            Logo você vai escolher seu concurso e cargo, e o cronograma será montado
            sozinho a partir do edital.
          </p>
        </div>
      </section>

      <section className="rounded-card border border-borda bg-superficie p-6">
        <h2 className="font-titulo text-lg font-semibold">Sua conta</h2>
        <dl className="mt-3 space-y-2 text-sm">
          <div>
            <dt className="text-texto-suave">E-mail</dt>
            <dd>{usuario.email}</dd>
          </div>
          <div>
            <dt className="text-texto-suave">Termos aceitos em</dt>
            <dd>
              {perfil?.aceite_termos_em
                ? new Date(perfil.aceite_termos_em).toLocaleString("pt-BR", {
                    timeZone: "America/Sao_Paulo",
                  })
                : "—"}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
