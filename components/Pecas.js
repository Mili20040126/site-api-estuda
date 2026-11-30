// =========================================================
// Pecas.js — componentes pequenos reaproveitados nas telas
// =========================================================
import { IconeMais } from "./Icones";
import { corDaDisciplina } from "@/lib/cores";

// ---------------------------------------------------------
// Cabeçalho da página: título, subtítulo e botão verde
// ---------------------------------------------------------
export function CabecalhoPagina({ titulo, subtitulo, textoBotao, aoClicarBotao }) {
  return (
    <div className="cabecalho-pagina">
      <div>
        <h1>{titulo}</h1>
        <p>{subtitulo}</p>
      </div>
      {textoBotao && (
        <button type="button" className="botao-primario" onClick={aoClicarBotao}>
          <IconeMais tamanho={16} /> {textoBotao}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------
// Etiqueta de prioridade. Se a tarefa está concluída, mostra "Feita".
// ---------------------------------------------------------
const TEXTO_PRIORIDADE = { alta: "Alta", media: "Média", baixa: "Baixa" };

export function EtiquetaPrioridade({ prioridade, concluida = false }) {
  if (concluida) return <span className="etiqueta feita">Feita</span>;
  return (
    <span className={`etiqueta ${prioridade}`}>
      {TEXTO_PRIORIDADE[prioridade] || prioridade}
    </span>
  );
}

// ---------------------------------------------------------
// Quadradinho colorido com a primeira letra da disciplina
// ---------------------------------------------------------
export function IconeDisciplina({ disciplina, tamanho = 32 }) {
  const cor = corDaDisciplina(disciplina?.cor);
  return (
    <span
      className="icone-disciplina"
      // "style" com chaves duplas: o primeiro par é do JSX, o segundo é um objeto
      style={{ background: cor.fundo, color: cor.texto, width: tamanho, height: tamanho }}
      aria-hidden="true"
    >
      {disciplina?.nome?.charAt(0) ?? "?"}
    </span>
  );
}

// ---------------------------------------------------------
// Barra de progresso (porcentagem de 0 a 100)
// ---------------------------------------------------------
export function BarraProgresso({ porcentagem, cor }) {
  return (
    <div
      className="barra-progresso"
      role="progressbar"
      aria-valuenow={porcentagem}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${porcentagem}%`, background: cor }} />
    </div>
  );
}

// ---------------------------------------------------------
// Mensagens de carregando / erro / lista vazia
// ---------------------------------------------------------
export function Estado({ carregando, erro, vazio, textoVazio = "Nada por aqui ainda." }) {
  if (carregando) return <p className="estado">Carregando...</p>;
  if (erro) return <p className="estado erro">Não foi possível carregar: {erro}</p>;
  if (vazio) return <p className="estado">{textoVazio}</p>;
  return null;
}

// ---------------------------------------------------------
// Botão de aba (Hoje / Esta semana / Todas / Pendentes...)
// ---------------------------------------------------------
export function Aba({ ativa, onClick, children }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={ativa}
      className={`aba ${ativa ? "ativa" : ""}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
