// =========================================================
// datas.js — funções de apoio para trabalhar com datas
// ---------------------------------------------------------
// O JavaScript guarda datas no objeto Date. Atenção: nele os
// meses começam do ZERO (0 = janeiro, 11 = dezembro) e os
// dias da semana também (0 = domingo, 6 = sábado).
// =========================================================

export const NOMES_MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export const MESES_CURTOS = [
  "jan", "fev", "mar", "abr", "mai", "jun",
  "jul", "ago", "set", "out", "nov", "dez",
];

export const DIAS_SEMANA = [
  "domingo", "segunda-feira", "terça-feira", "quarta-feira",
  "quinta-feira", "sexta-feira", "sábado",
];

// Retorna a data com o horário zerado (00:00), útil para comparar só o dia
export function inicioDoDia(data) {
  const copia = new Date(data);
  copia.setHours(0, 0, 0, 0);
  return copia;
}

// Soma (ou subtrai, se negativo) uma quantidade de dias
export function somarDias(data, dias) {
  const copia = new Date(data);
  copia.setDate(copia.getDate() + dias);
  return copia;
}

// Diz se duas datas caem no mesmo dia (ignorando o horário)
export function mesmoDia(a, b) {
  return inicioDoDia(a).getTime() === inicioDoDia(b).getTime();
}

// Quantos dias faltam de hoje até a data (0 = hoje, 1 = amanhã, -1 = ontem)
export function diasAte(data) {
  const umDia = 24 * 60 * 60 * 1000; // um dia em milissegundos
  return Math.round((inicioDoDia(data) - inicioDoDia(new Date())) / umDia);
}

// "14:00"
export function formatarHora(data) {
  return new Date(data).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// "17 nov."
export function formatarDiaMes(data) {
  const d = new Date(data);
  return `${d.getDate()} ${MESES_CURTOS[d.getMonth()]}.`;
}

// Texto do prazo: "Hoje, 14:00", "Amanhã, 09:00" ou "25 de nov, 10:30"
export function formatarPrazo(data) {
  const dias = diasAte(data);
  if (dias === 0) return `Hoje, ${formatarHora(data)}`;
  if (dias === 1) return `Amanhã, ${formatarHora(data)}`;
  const d = new Date(data);
  return `${d.getDate()} de ${MESES_CURTOS[d.getMonth()]}, ${formatarHora(data)}`;
}

// Monta as 42 casinhas (6 semanas x 7 dias) de um calendário mensal.
// Inclui os últimos dias do mês anterior e os primeiros do próximo,
// para completar as semanas. "comecaNaSegunda" define a primeira coluna.
export function gerarDiasDoCalendario(ano, mes, comecaNaSegunda = false) {
  const primeiroDia = new Date(ano, mes, 1);
  let deslocamento = primeiroDia.getDay(); // 0 = domingo
  if (comecaNaSegunda) deslocamento = (deslocamento + 6) % 7;

  const inicio = somarDias(primeiroDia, -deslocamento);
  const dias = [];
  for (let i = 0; i < 42; i++) {
    const data = somarDias(inicio, i);
    dias.push({ data, doMesAtual: data.getMonth() === mes });
  }
  return dias;
}

// Para preencher <input type="date">, que espera "AAAA-MM-DD".
// Usamos os getters LOCAIS (getDate, getMonth...) para não errar o dia por causa do fuso.
export function paraCampoData(data) {
  const d = new Date(data);
  const mes = String(d.getMonth() + 1).padStart(2, "0");
  const dia = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mes}-${dia}`;
}

// Para preencher <input type="time">, que espera "HH:MM"
export function paraCampoHora(data) {
  const d = new Date(data);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
