// XP, nível, sequência de dias e frases de incentivo.

const XP_POR_NIVEL = 100;

export function nivel(xp: number) {
  return Math.floor(xp / XP_POR_NIVEL) + 1;
}

// Quanto falta para o próximo nível (0 a 100%)
export function progressoDoNivel(xp: number) {
  return xp % XP_POR_NIVEL;
}

function somarDias(dataISO: string, dias: number) {
  const [a, m, d] = dataISO.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

// Sequência de dias estudados. Dias de folga (fora da rotina) não quebram
// a sequência. Se hoje ainda não foi registrado, conta a partir de ontem.
export function sequencia(datasEstudadas: string[], diasEstudo: number[], hoje: string) {
  const estudou = new Set(datasEstudadas);
  let total = 0;
  let data = estudou.has(hoje) ? hoje : somarDias(hoje, -1);

  for (let i = 0; i < 400; i++) {
    const [a, m, d] = data.split("-").map(Number);
    const diaSemana = new Date(Date.UTC(a, m - 1, d)).getUTCDay();
    if (estudou.has(data)) total++;
    else if (diasEstudo.includes(diaSemana)) break; // faltou num dia de estudo
    data = somarDias(data, -1);
  }
  return total;
}

const FRASES = [
  "Constância vence intensidade. Um bloco por vez.",
  "Cada tópico concluído é uma pétala a menos até a posse.",
  "Você não precisa estudar tudo hoje. Só o plano de hoje.",
  "Errar na questão de treino é acertar na prova.",
  "Pequenos passos, todos os dias. É assim que se passa.",
  "Revisar é tão importante quanto aprender. Confie no processo.",
  "Seu eu do futuro, aprovado, agradece o esforço de hoje.",
  "Descansar também faz parte do plano.",
];

// Uma frase por dia (muda à meia-noite)
export function fraseDoDia(hoje: string) {
  const numero = Number(hoje.replaceAll("-", ""));
  return FRASES[numero % FRASES.length];
}
