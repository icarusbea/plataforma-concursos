// CRONOGRAMA AUTOMÁTICO
// Não é salvo no banco: é calculado na hora, a partir dos tópicos pendentes,
// dos dias de estudo do aluno e da data da prova. Por isso, se o aluno perde
// um dia, o que ficou pendente passa sozinho para os próximos dias.

export type TopicoPlano = {
  id: string;
  titulo: string;
  materiaNome: string;
  peso: number; // 1 = gerais, 2 = específicas (aparecem com mais frequência)
  concluidoHoje?: boolean;
};

export type MateriaPlano = {
  nome: string;
  peso: number;
  pendentes: TopicoPlano[]; // em ordem do edital
};

export type DiaPlano = {
  data: string; // "2026-12-03"
  tipo: "estudo" | "revisao" | "descanso" | "prova";
  topicos: TopicoPlano[];
};

// Bloco pomodoro: 45 min de estudo + 15 de descanso + 30 de questões
export const BLOCO = { estudo: 45, descanso: 15, questoes: 30 };
const MINUTOS_BLOCO = BLOCO.estudo + BLOCO.descanso + BLOCO.questoes;
const DIAS_REVISAO = 7; // a última semana antes da prova é só revisão

// Quantos tópicos (blocos) cabem num dia
export function blocosPorDia(horasDia: number) {
  return Math.max(1, Math.floor((horasDia * 60) / MINUTOS_BLOCO));
}

// Se o aluno tem menos de 1h30 por dia, o bloco encolhe na mesma proporção
export function tamanhoDoBloco(horasDia: number) {
  const minutos = horasDia * 60;
  if (minutos >= MINUTOS_BLOCO) return BLOCO;
  const estudo = Math.round(minutos / 2);
  const descanso = Math.round(minutos / 6);
  return { estudo, descanso, questoes: minutos - estudo - descanso };
}

// Fila de estudo: intercala as matérias, dando mais vez às de peso maior.
// Ex.: com pesos 1 e 2, as específicas aparecem duas vezes mais.
export function montarFila(materias: MateriaPlano[]) {
  const restantes = materias.map((m) => ({ ...m, pendentes: [...m.pendentes], usados: 0 }));
  const fila: TopicoPlano[] = [];
  for (;;) {
    const candidatas = restantes.filter((m) => m.pendentes.length > 0);
    if (candidatas.length === 0) break;
    // escolhe a matéria que está mais "atrasada" em relação ao seu peso
    candidatas.sort((a, b) => a.usados / a.peso - b.usados / b.peso);
    const escolhida = candidatas[0];
    fila.push(escolhida.pendentes.shift()!);
    escolhida.usados++;
  }
  return fila;
}

function somarDias(dataISO: string, dias: number) {
  const [a, m, d] = dataISO.split("-").map(Number);
  const data = new Date(Date.UTC(a, m - 1, d + dias));
  return data.toISOString().slice(0, 10);
}

function diaDaSemana(dataISO: string) {
  const [a, m, d] = dataISO.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d)).getUTCDay(); // 0 = domingo
}

// Monta o plano dia a dia, de hoje até a prova.
export function montarCronograma(opcoes: {
  hoje: string;
  dataProva: string | null;
  diasEstudo: number[]; // 0 = domingo ... 6 = sábado
  horasDia: number;
  materias: MateriaPlano[];
  concluidosHoje: TopicoPlano[]; // tópicos que o aluno já concluiu hoje
  diasParaMostrar?: number;
}) {
  const { hoje, dataProva, diasEstudo, horasDia, materias, concluidosHoje } = opcoes;
  const porDia = blocosPorDia(horasDia);
  const fila = montarFila(materias);
  const inicioRevisao = dataProva ? somarDias(dataProva, -DIAS_REVISAO) : null;

  // Até onde montar: a prova, ou um ano se não houver data
  const limite = dataProva ?? somarDias(hoje, 365);
  const dias: DiaPlano[] = [];

  for (let data = hoje; data <= limite; data = somarDias(data, 1)) {
    if (data === dataProva) {
      dias.push({ data, tipo: "prova", topicos: [] });
      break;
    }
    if (!diasEstudo.includes(diaDaSemana(data))) {
      dias.push({ data, tipo: "descanso", topicos: [] });
      continue;
    }
    if (inicioRevisao && data >= inicioRevisao) {
      dias.push({ data, tipo: "revisao", topicos: [] });
      continue;
    }
    // Hoje: o que já foi concluído hoje continua aparecendo (marcado)
    const jaFeitos = data === hoje ? concluidosHoje.map((t) => ({ ...t, concluidoHoje: true })) : [];
    const vagas = Math.max(0, porDia - jaFeitos.length);
    const novos = fila.splice(0, vagas);
    const topicos = [...jaFeitos, ...novos];
    dias.push({ data, tipo: topicos.length ? "estudo" : "revisao", topicos });
  }

  return {
    dias,
    porDia,
    // tópicos que não couberam antes da semana de revisão
    naoCouberam: fila.length,
  };
}
