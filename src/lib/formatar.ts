// Funções pequenas para mostrar datas, dinheiro e dias da semana em português.

export const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

// "2027-04-04" -> "4 de abril de 2027"
export function dataPorExtenso(dataISO: string) {
  const [ano, mes, dia] = dataISO.split("-").map(Number);
  return new Date(Date.UTC(ano, mes - 1, dia)).toLocaleDateString("pt-BR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// 1631.76 -> "R$ 1.631,76"
export function dinheiro(valor: number) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Data de hoje no horário de Brasília, no formato "2026-12-03"
export function hojeEmBrasilia() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

// Quantos dias faltam de hoje até a data informada
export function diasAte(dataISO: string) {
  const paraUTC = (d: string) => {
    const [a, m, dia] = d.split("-").map(Number);
    return Date.UTC(a, m - 1, dia);
  };
  return Math.round((paraUTC(dataISO) - paraUTC(hojeEmBrasilia())) / 86_400_000);
}

// 2 -> "2 h"; 1.5 -> "1h30"
export function horas(valor: number) {
  const inteiras = Math.floor(valor);
  const minutos = Math.round((valor - inteiras) * 60);
  return minutos ? `${inteiras}h${String(minutos).padStart(2, "0")}` : `${inteiras} h`;
}
