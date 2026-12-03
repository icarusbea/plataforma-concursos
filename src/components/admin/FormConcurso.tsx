import { salvarConcurso } from "@/app/admin/acoes";
import { CampoAdmin, FormAcao, SelecaoAdmin } from "@/components/admin/FormAcao";

type DadosConcurso = {
  id: string;
  nome: string;
  orgaos: string;
  banca: string;
  data_prova: string | null;
  inscricoes_inicio: string | null;
  inscricoes_fim: string | null;
  edital_url: string | null;
  status: string;
};

// Formulário de criar/editar concurso
export function FormConcurso({ concurso }: { concurso?: DadosConcurso }) {
  return (
    <FormAcao acao={salvarConcurso} botao={concurso ? "Salvar concurso" : "Criar concurso"}>
      <input type="hidden" name="id" value={concurso?.id ?? ""} />
      <div className="grid gap-3 sm:grid-cols-2">
        <CampoAdmin rotulo="Nome" nome="nome" valor={concurso?.nome} obrigatorio />
        <CampoAdmin rotulo="Órgãos" nome="orgaos" valor={concurso?.orgaos} />
        <CampoAdmin rotulo="Banca" nome="banca" valor={concurso?.banca ?? "FCC"} />
        <CampoAdmin rotulo="Data da prova" nome="data_prova" tipo="date" valor={concurso?.data_prova} />
        <CampoAdmin rotulo="Início das inscrições" nome="inscricoes_inicio" tipo="date" valor={concurso?.inscricoes_inicio} />
        <CampoAdmin rotulo="Fim das inscrições" nome="inscricoes_fim" tipo="date" valor={concurso?.inscricoes_fim} />
        <CampoAdmin rotulo="Link do edital" nome="edital_url" tipo="url" valor={concurso?.edital_url} />
        <SelecaoAdmin
          rotulo="Situação"
          nome="status"
          valor={concurso?.status ?? "rascunho"}
          opcoes={[
            { valor: "rascunho", rotulo: "Rascunho (escondido dos alunos)" },
            { valor: "publicado", rotulo: "Publicado (aparece no cadastro)" },
          ]}
        />
      </div>
    </FormAcao>
  );
}
