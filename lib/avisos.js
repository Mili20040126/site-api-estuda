// =========================================================
// avisos.js — aviso sonoro e notificação do sistema
// ---------------------------------------------------------
// SOM: criado pela Web Audio API do navegador (não precisa de
// arquivo .mp3). O som é AGENDADO no "relógio de áudio" assim
// que o foco começa. Isso é importante: com a aba minimizada, o
// Chrome deixa o setInterval mais lento (até 1 vez por minuto),
// mas o relógio de áudio continua preciso. Assim o aviso toca
// na hora certa mesmo com o site minimizado.
//
// NOTIFICAÇÃO: o aviso que aparece no canto da tela do sistema
// operacional. Só funciona se a pessoa permitir.
// =========================================================

let contexto = null; // o AudioContext (criado no primeiro clique)
let agendados = []; // sons agendados, para poder cancelar ao pausar

// O navegador só deixa tocar som depois de um clique da pessoa.
// Por isso chamamos esta função dentro do clique em "começar".
export function prepararSom() {
  if (typeof window === "undefined") return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return; // navegador muito antigo: fica sem som
  if (!contexto) contexto = new Audio();
  if (contexto.state === "suspended") contexto.resume();
}

// Agenda UMA nota: frequência (Hz), quando começa e quanto dura (segundos)
function agendarNota(frequencia, inicio, duracao) {
  const oscilador = contexto.createOscillator(); // gera a onda sonora
  const volume = contexto.createGain(); // controla o volume
  oscilador.type = "sine"; // onda suave, tipo "sininho"
  oscilador.frequency.value = frequencia;

  // Sobe o volume rápido e desce devagar: soa como um "plim"
  volume.gain.setValueAtTime(0.0001, inicio);
  volume.gain.exponentialRampToValueAtTime(0.3, inicio + 0.02);
  volume.gain.exponentialRampToValueAtTime(0.0001, inicio + duracao);

  oscilador.connect(volume).connect(contexto.destination);
  oscilador.start(inicio);
  oscilador.stop(inicio + duracao + 0.05);
  agendados.push(oscilador);
  // Quando terminar, sai da lista
  oscilador.onended = () => {
    agendados = agendados.filter((o) => o !== oscilador);
  };
}

// Melodias: fim do foco (sobe = "hora de descansar")
// e fim do descanso (desce = "hora de voltar")
const MELODIAS = {
  fimFoco: [
    [659, 0], // Mi
    [784, 0.22], // Sol
    [1047, 0.44], // Dó agudo
  ],
  fimDescanso: [
    [1047, 0],
    [784, 0.22],
    [659, 0.44],
  ],
};

// Agenda a melodia para tocar daqui a "emSegundos".
// Ela toca 2 vezes, com 1,5 s entre elas, para chamar atenção.
export function agendarSinal(tipo, emSegundos) {
  if (!contexto) return;
  const inicio = contexto.currentTime + Math.max(0, emSegundos);
  [0, 1.5].forEach((repeticao) => {
    MELODIAS[tipo].forEach(([frequencia, atraso]) => {
      agendarNota(frequencia, inicio + repeticao + atraso, 0.9);
    });
  });
}

// Cancela tudo o que foi agendado (ao pausar, reiniciar ou pular)
export function cancelarSinais() {
  agendados.forEach((oscilador) => {
    try {
      oscilador.stop();
    } catch {
      // já tinha terminado: não faz nada
    }
  });
  agendados = [];
}

// ---------------------------------------------------------
// Notificação do sistema
// ---------------------------------------------------------

// Pede permissão (só pergunta uma vez; depois o navegador lembra)
export async function pedirPermissaoNotificacao() {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission === "default") {
    await Notification.requestPermission();
  }
}

// Mostra a notificação, mas só se a pessoa NÃO estiver olhando o site
// (se estiver, a própria tela e o som já avisam)
export function notificar(titulo, mensagem) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted" || !document.hidden) return;
  const aviso = new Notification(titulo, {
    body: mensagem,
    icon: "/icon.svg",
    tag: "estuda-foco", // um aviso novo substitui o anterior
  });
  // Clicar na notificação traz o site de volta
  aviso.onclick = () => {
    window.focus();
    aviso.close();
  };
}
