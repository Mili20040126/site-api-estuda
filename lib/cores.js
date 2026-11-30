// =========================================================
// cores.js — cores das disciplinas
// ---------------------------------------------------------
// Cada disciplina tem uma "cor" (um nome, ex.: "verde").
// Aqui transformamos esse nome em duas cores: "fundo"
// (clarinho) e "texto" (mais forte).
//
// Usamos variáveis CSS (definidas em styles/base.css) em vez
// de códigos hex, para as cores mudarem no tema escuro.
// =========================================================

// Lista de cores que o usuário pode escolher ao criar uma disciplina
export const NOMES_CORES = ["verde", "salvia", "areia", "terracota", "mostarda", "oliva"];

// Nome que aparece para o usuário (acessibilidade e dica ao passar o mouse)
export const ROTULOS_CORES = {
  verde: "Verde",
  salvia: "Sálvia",
  areia: "Areia",
  terracota: "Terracota",
  mostarda: "Mostarda",
  oliva: "Oliva",
};

// Se a cor não existir (ou vier vazia da API), usamos "verde"
export function corDaDisciplina(nomeCor) {
  const nome = NOMES_CORES.includes(nomeCor) ? nomeCor : "verde";
  return {
    fundo: `var(--disc-${nome}-fundo)`,
    texto: `var(--disc-${nome}-texto)`,
  };
}
