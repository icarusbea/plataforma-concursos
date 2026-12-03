import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { exigirUsuario } from "@/lib/usuario";
import type { Cargo, Concurso } from "@/lib/tipos";
import { Onboarding } from "./Onboarding";

export const metadata: Metadata = { title: "Primeiro acesso" };

// Tela em que o aluno escolhe concurso, cargo, dias e horas de estudo.
// Também serve para TROCAR de concurso ou cargo depois.
export default async function PaginaPrimeiroAcesso() {
  const { perfil, supabase } = await exigirUsuario();
  if (!perfil?.aceite_termos_em) redirect("/aceitar-termos");

  // O RLS só devolve concursos publicados (e os cargos deles)
  const [{ data: concursos }, { data: cargos }] = await Promise.all([
    supabase
      .from("concursos")
      .select("id, nome, orgaos, banca, data_prova")
      .eq("status", "publicado")
      .order("data_prova"),
    supabase
      .from("cargos")
      .select(
        "id, concurso_id, nome, escolaridade, so_ensino_medio, vagas, salario, turno, qtd_gerais, qtd_especificas, peso_gerais, peso_especificas, nota_minima",
      )
      .order("nome"),
  ]);

  const jaEscolheu = Boolean(perfil.cargo_id);

  return (
    <div className="flex min-h-dvh flex-col items-center px-4 py-6">
      <header className="w-full max-w-xl">
        <Logo href={jaEscolheu ? "/painel" : "/"} />
      </header>
      <main className="mt-6 w-full max-w-xl">
        <Onboarding
          concursos={(concursos ?? []) as Concurso[]}
          cargos={(cargos ?? []) as Cargo[]}
          inicial={{
            concursoId: perfil.concurso_id ?? "",
            cargoId: perfil.cargo_id ?? "",
            dias: perfil.dias_estudo ?? [1, 2, 3, 4, 5, 6],
            horas: Number(perfil.horas_dia ?? 2),
          }}
          jaEscolheu={jaEscolheu}
        />
      </main>
    </div>
  );
}
