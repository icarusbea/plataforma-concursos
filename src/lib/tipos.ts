// Formatos dos dados que vêm do banco (para o editor de código ajudar).

export type Concurso = {
  id: string;
  nome: string;
  orgaos: string;
  banca: string;
  data_prova: string | null; // "2027-04-04"
};

export type Cargo = {
  id: string;
  concurso_id: string;
  nome: string;
  escolaridade: string;
  so_ensino_medio: boolean;
  vagas: number | null;
  salario: number | null;
  turno: string | null;
  qtd_gerais: number;
  qtd_especificas: number;
  peso_gerais: number;
  peso_especificas: number;
  nota_minima: number;
};
