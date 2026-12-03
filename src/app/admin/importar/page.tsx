import type { Metadata } from "next";
import { exigirAdmin } from "@/lib/admin";
import { ImportarEdital } from "./ImportarEdital";

export const metadata: Metadata = { title: "Importar edital" };

// A IA pode levar alguns minutos para ler um edital grande
export const maxDuration = 300;

export default async function PaginaImportar({ searchParams }: { searchParams: Promise<{ cargo?: string }> }) {
  const { cargo } = await searchParams;
  const { supabase } = await exigirAdmin();
  const [{ data: cargos }, { data: materias }] = await Promise.all([
    supabase.from("cargos").select("id, nome, concursos(nome)").order("nome"),
    supabase.from("materias").select("nome"),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div>
        <h1 className="font-titulo text-2xl font-semibold">Importar edital</h1>
        <p className="text-sm text-texto-suave">
          Cole o <strong>conteúdo programático</strong> (ou envie o PDF). A IA sugere matérias e tópicos; você revisa
          antes de salvar. Nada é salvo sem a sua confirmação.
        </p>
      </div>
      <ImportarEdital
        cargos={(cargos ?? []).map((c) => ({
          id: c.id,
          nome: `${c.nome} — ${(c.concursos as unknown as { nome: string }).nome}`,
        }))}
        cargoInicial={cargo ?? ""}
        materiasExistentes={(materias ?? []).map((m) => m.nome)}
      />
    </div>
  );
}
