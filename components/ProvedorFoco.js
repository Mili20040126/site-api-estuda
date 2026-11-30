// =========================================================
// ProvedorFoco.js — cronômetro Pomodoro (foco + descanso)
// ---------------------------------------------------------
// Ciclo:  FOCO 25 min → DESCANSO 5 min → FOCO 25 min → ...
//         a cada 4 focos, o descanso é de 15 min.
// - Fim do foco: toca o som, notifica e o descanso começa sozinho.
// - Fim do descanso: toca o som, notifica e o próximo foco
//   começa sozinho. O ciclo só para quando a pessoa pausa.
//
// Fica no layout das telas internas, então continua contando
// ao trocar de página ou fechar a janela do cronômetro.
//
// Como o tempo é contado: guardamos a HORA DE TÉRMINO (fimEm)
// e calculamos "quanto falta" comparando com a hora atual.
// Assim, mesmo que o navegador atrase o setInterval com o site
// minimizado, o tempo mostrado volta certo ao reabrir.
// =========================================================
"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  prepararSom, agendarSinal, cancelarSinais, pedirPermissaoNotificacao, notificar,
} from "@/lib/avisos";

export const MINUTOS_FOCO = 25;
export const MINUTOS_DESCANSO = 5;
export const MINUTOS_DESCANSO_LONGO = 15;
export const FOCOS_ATE_DESCANSO_LONGO = 4;

const MINUTO = 60 * 1000; // um minuto em milissegundos

// Duração do descanso depois de "focosFeitos" focos
function minutosDescanso(focosFeitos) {
  return focosFeitos % FOCOS_ATE_DESCANSO_LONGO === 0 ? MINUTOS_DESCANSO_LONGO : MINUTOS_DESCANSO;
}

// Estado inicial: foco parado, 25 minutos
const INICIAL = {
  fase: "foco", // "foco" ou "descanso"
  rodando: false,
  fimEm: null, // hora (em ms) em que a fase termina, quando está rodando
  restanteMs: MINUTOS_FOCO * MINUTO, // quanto falta, quando está parado
  focosFeitos: 0, // focos completos nesta sessão
  aviso: "", // mensagem curta depois de uma fase terminar
};

const FocoContext = createContext(null);

export function ProvedorFoco({ children }) {
  const [estado, setEstado] = useState(INICIAL);
  const [agora, setAgora] = useState(Date.now()); // atualiza a tela a cada tique

  // useRef guarda o estado mais recente para o setInterval ler
  // (dentro do intervalo, o "estado" do useState ficaria desatualizado)
  const estadoRef = useRef(estado);
  function atualizar(novo) {
    estadoRef.current = novo;
    setEstado(novo);
  }

  // ---------- Tique: a cada 0,25 s confere se a fase acabou ----------
  useEffect(() => {
    if (!estado.rodando) return;

    const intervalo = setInterval(() => {
      const atual = estadoRef.current;
      const momento = Date.now();
      setAgora(momento);
      if (momento < atual.fimEm) return; // ainda não acabou

      if (atual.fase === "foco") {
        // Acabou o FOCO → começa o descanso sozinho.
        // O descanso termina "X minutos depois do fim do foco"
        // (e não "X minutos depois de agora"), para não acumular atraso.
        const focosFeitos = atual.focosFeitos + 1;
        const descanso = minutosDescanso(focosFeitos);
        atualizar({
          ...atual,
          fase: "descanso",
          fimEm: atual.fimEm + descanso * MINUTO,
          focosFeitos,
          aviso: `Foco concluído! Descanse ${descanso} minutos.`,
        });
        notificar("Foco concluído!", `Hora de descansar ${descanso} minutos.`);
      } else {
        // Acabou o DESCANSO → o próximo foco começa sozinho
        atualizar({
          ...atual,
          fase: "foco",
          fimEm: atual.fimEm + MINUTOS_FOCO * MINUTO,
          aviso: "Descanso acabou. Novo foco começou!",
        });
        notificar("Descanso acabou", "O próximo foco já começou.");
      }
    }, 250);

    // Limpa o intervalo quando para (senão ele continuaria rodando)
    return () => clearInterval(intervalo);
  }, [estado.rodando]);

  // ---------- Ações ----------

  // Agenda os sons das próximas trocas de fase, todos de uma vez.
  // Como o ciclo continua sozinho, já deixamos marcadas 24 trocas
  // (cerca de 6 horas). Fazer isso agora, no clique, garante que os
  // sons toquem na hora certa mesmo com o site minimizado.
  function agendarProximosAvisos(fase, segundosAteFim, focosFeitos) {
    let tempo = segundosAteFim;
    let faseAtual = fase;
    let focos = focosFeitos;
    for (let troca = 0; troca < 24; troca++) {
      if (faseAtual === "foco") {
        agendarSinal("fimFoco", tempo);
        focos += 1;
        tempo += minutosDescanso(focos) * 60; // depois vem o descanso
        faseAtual = "descanso";
      } else {
        agendarSinal("fimDescanso", tempo);
        tempo += MINUTOS_FOCO * 60; // depois vem o foco
        faseAtual = "foco";
      }
    }
  }

  // Começa (ou continua) a partir de um estado
  function comecar(base) {
    // Estas três coisas precisam acontecer DENTRO do clique
    // (o navegador só libera som e notificação depois de um clique)
    prepararSom();
    pedirPermissaoNotificacao();
    cancelarSinais();

    agendarProximosAvisos(base.fase, base.restanteMs / 1000, base.focosFeitos);
    atualizar({ ...base, rodando: true, fimEm: Date.now() + base.restanteMs, aviso: "" });
    setAgora(Date.now());
  }

  // Começa ou continua a fase atual
  function iniciar() {
    comecar(estadoRef.current);
  }

  function pausar() {
    cancelarSinais();
    const atual = estadoRef.current;
    atualizar({ ...atual, rodando: false, fimEm: null, restanteMs: Math.max(0, atual.fimEm - Date.now()) });
  }

  // Volta para o começo do foco (mantém a contagem de focos feitos)
  function reiniciar() {
    cancelarSinais();
    atualizar({ ...INICIAL, focosFeitos: estadoRef.current.focosFeitos });
  }

  // Pula o descanso: o próximo foco começa na hora
  function pularDescanso() {
    comecar({ ...INICIAL, focosFeitos: estadoRef.current.focosFeitos });
  }

  // ---------- Valores calculados para as telas ----------
  const restanteMs = estado.rodando ? Math.max(0, estado.fimEm - agora) : estado.restanteMs;
  const totalSegundos = Math.ceil(restanteMs / 1000);
  const minutos = String(Math.floor(totalSegundos / 60)).padStart(2, "0");
  const segundos = String(totalSegundos % 60).padStart(2, "0");
  const tempoFormatado = `${minutos}:${segundos}`; // ex.: "24:58"

  const duracaoFaseMs =
    (estado.fase === "foco" ? MINUTOS_FOCO : minutosDescanso(estado.focosFeitos)) * MINUTO;
  const porcentagem = Math.round(((duracaoFaseMs - restanteMs) / duracaoFaseMs) * 100);

  // "Em andamento" = já começou (rodando, pausado no meio, ou no descanso)
  const emAndamento = estado.rodando || estado.fase === "descanso" || restanteMs < duracaoFaseMs;

  // Número do foco atual dentro do ciclo de 4 (1, 2, 3 ou 4)
  const focoDoCiclo = (estado.focosFeitos % FOCOS_ATE_DESCANSO_LONGO) + (estado.fase === "foco" ? 1 : 0);

  // ---------- Título da aba: mostra o tempo com o site minimizado ----------
  const tituloOriginal = useRef("");
  useEffect(() => {
    if (!tituloOriginal.current) tituloOriginal.current = document.title;
    if (emAndamento) {
      const nomeFase = estado.fase === "foco" ? "Foco" : "Descanso";
      document.title = `${tempoFormatado} · ${nomeFase}${estado.rodando ? "" : " (pausado)"} — estuda`;
    } else {
      document.title = tituloOriginal.current;
    }
  }, [tempoFormatado, emAndamento, estado.fase, estado.rodando]);

  return (
    <FocoContext.Provider
      value={{
        fase: estado.fase,
        rodando: estado.rodando,
        aviso: estado.aviso,
        focosFeitos: estado.focosFeitos,
        focoDoCiclo,
        tempoFormatado,
        porcentagem,
        emAndamento,
        iniciar,
        pausar,
        reiniciar,
        pularDescanso,
      }}
    >
      {children}
    </FocoContext.Provider>
  );
}

export function useFoco() {
  return useContext(FocoContext);
}
