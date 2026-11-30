// =========================================================
// /  — Visão geral (tela "Painel do estudante" do Figma)
// =========================================================
"use client";

import { useState } from "react";
import Link from "next/link";
import BarraTopo from "@/components/BarraTopo";
import { useDados } from "@/components/ProvedorDados";
import { useFoco } from "@/components/ProvedorFoco";
import {
  CabecalhoPagina, EtiquetaPrioridade, IconeDisciplina, BarraProgresso, Estado, Aba,
} from "@/components/Pecas";
import {
  IconeSetaDiagonal, IconeSetaEsquerda, IconeSetaDireita, IconeCheck, IconePlay, IconePausa,
} from "@/components/Icones";
import { corDaDisciplina } from "@/lib/cores";
import {
  NOMES_MESES, DIAS_SEMANA, mesmoDia, diasAte, formatarHora, gerarDiasDoCalendario,
} from "@/lib/datas";

// Mostra números sempre com 2 dígitos: 4 → "04" (como no protótipo)
const doisDigitos = (n) => String(n).padStart(2, "0");

export default function PaginaVisaoGeral() {
  const {
    tarefas, tarefasDaBusca, disciplinas, carregando, erro, busca, combinaComBusca,
    alternarConcluida, disciplinaDaTarefa, abrirNovaTarefa, abrirEdicao,
  } = useDados();
  const foco = useFoco(); // cronômetro de foco (o mesmo do menu lateral)

  // Aba escolhida na lista "Suas tarefas"
  const [aba, setAba] = useState("hoje");

  const hoje = new Date();

  // ----- Cálculos feitos a partir dos dados da API -----
  // .filter() cria uma nova lista só com os itens que passam no teste
  const tarefasDeHoje = tarefas.filter((t) => mesmoDia(t.prazo, hoje));
  const pendentesHoje = tarefasDeHoje.filter((t) => !t.concluida);
  const altaPrioridadeHoje = pendentesHoje.filter((t) => t.prioridade === "alta").length;

  // "Esta semana" = de hoje até domingo
  const diasAteDomingo = (7 - hoje.getDay()) % 7;
  const tarefasDaSemana = tarefas.filter((t) => {
    const d = diasAte(t.prazo);
    return d >= 0 && d <= diasAteDomingo && !t.concluida;
  });
  const tarefasConcluidas = tarefas.filter((t) => t.concluida);

  // Provas dos próximos 7 dias, da mais próxima para a mais distante
  const proximasProvas = tarefas
    .filter((t) => t.tipo === "prova" && !t.concluida && diasAte(t.prazo) >= 0)
    .sort((a, b) => new Date(a.prazo) - new Date(b.prazo));
  const provasDaSemana = proximasProvas.filter((t) => diasAte(t.prazo) <= 7);

  // Lista mostrada conforme a aba escolhida (e a busca do topo, se houver)
  const listas = { hoje: tarefasDeHoje, semana: tarefasDaSemana, concluidas: tarefasConcluidas };
  const listaVisivel = listas[aba]
    .filter((t) => tarefasDaBusca.includes(t))
    .slice(0, 5); // no máximo 5 itens

  // Disciplinas mostradas em "Um pouco a cada dia": primeiro as das tarefas de hoje
  const disciplinasEmDestaque = [
    ...new Set([...tarefasDeHoje.map((t) => t.disciplinaId), ...disciplinas.map((d) => d.id)]),
  ]
    .slice(0, 3)
    .map((id) => disciplinas.find((d) => d.id === id))
    .filter((d) => d && combinaComBusca(d.nome));

  const concluidasHoje = tarefasDeHoje.filter((t) => t.concluida).length;

  return (
    <>
      <BarraTopo pagina="Visão geral" textoBusca="Buscar tarefas, disciplinas..." />
      <CabecalhoPagina
        titulo="Seu próximo passo começa aqui."
        subtitulo="Organize o dia, encontre seu ritmo e aprenda um pouco mais."
        textoBotao="Nova tarefa"
        aoClicarBotao={abrirNovaTarefa}
      />

      {/* ---------- 4 cards de números ---------- */}
      <section className="numeros numeros-2" aria-label="Resumo">
        <CardNumero
          rotulo="Tarefas para hoje"
          valor={doisDigitos(pendentesHoje.length)}
          unidade="tarefas"
          detalhe={`${altaPrioridadeHoje} de alta prioridade`}
        />
        <CardNumero
          rotulo="Próximas provas"
          valor={doisDigitos(provasDaSemana.length)}
          unidade="esta semana"
          detalhe={
            provasDaSemana.length > 0
              ? `A próxima é ${textoDiaDaSemana(provasDaSemana[0].prazo)}`
              : "Nenhuma prova por perto"
          }
        />
      </section>

      <div className="painel-grade">
        {/* ================= COLUNA DA ESQUERDA ================= */}
        <div className="painel-coluna">
          <section className="card card-tarefas">
            <div className="card-cabecalho">
              <h2>Suas tarefas</h2>
              <Link href="/tarefas" className="link-ver-todas">
                Ver todas <IconeSetaDiagonal tamanho={12} />
              </Link>
            </div>

            <div className="abas" role="tablist">
              <Aba ativa={aba === "hoje"} onClick={() => setAba("hoje")}>
                Hoje · {tarefasDeHoje.length}
              </Aba>
              <Aba ativa={aba === "semana"} onClick={() => setAba("semana")}>
                Esta semana
              </Aba>
              <Aba ativa={aba === "concluidas"} onClick={() => setAba("concluidas")}>
                Concluídas
              </Aba>
            </div>

            <Estado
              carregando={carregando}
              erro={erro}
              vazio={listaVisivel.length === 0}
              textoVazio={busca ? `Nenhuma tarefa encontrada para “${busca}”.` : "Nenhuma tarefa nesta aba."}
            />

            <ul className="lista-tarefas lista-painel">
              {!carregando &&
                listaVisivel.map((tarefa) => (
                  <li key={tarefa.id} className={`item-tarefa ${tarefa.concluida ? "concluida" : ""}`}>
                    <input
                      type="checkbox"
                      className="caixa-selecao"
                      checked={tarefa.concluida}
                      onChange={() => alternarConcluida(tarefa)}
                      aria-label={`Concluir: ${tarefa.titulo}`}
                    />
                    {/* Clicar no texto abre a edição da tarefa */}
                    <button type="button" className="item-tarefa-textos botao-texto"
                      onClick={() => abrirEdicao(tarefa)}>
                      {/* <span> porque <p> não pode ficar dentro de <button> no HTML */}
                      <span className="item-tarefa-titulo">{tarefa.titulo}</span>
                      <span className="item-tarefa-info">
                        {disciplinaDaTarefa(tarefa)?.nome} ·{" "}
                        {tarefa.concluida ? "Concluída" : formatarHora(tarefa.prazo)}
                      </span>
                    </button>
                    <EtiquetaPrioridade prioridade={tarefa.prioridade} concluida={tarefa.concluida} />
                  </li>
                ))}
            </ul>
          </section>

          <section>
            <div className="card-cabecalho secao-disciplinas-titulo">
              <h2 className="titulo-secao">Um pouco a cada dia</h2>
              <Link href="/disciplinas" className="link-ver-todas">
                Todas as disciplinas <IconeSetaDiagonal tamanho={12} />
              </Link>
            </div>

            <div className="disciplinas-resumo">
              {disciplinasEmDestaque.map((disciplina) => {
                // Progresso = tarefas concluídas ÷ total de tarefas da disciplina
                const daDisciplina = tarefas.filter((t) => t.disciplinaId === disciplina.id);
                const feitas = daDisciplina.filter((t) => t.concluida).length;
                const porcentagem = daDisciplina.length
                  ? Math.round((feitas / daDisciplina.length) * 100)
                  : 0;
                const cor = corDaDisciplina(disciplina.cor);

                return (
                  <article key={disciplina.id} className="card card-disciplina-mini">
                    <div className="disciplina-mini-topo">
                      <IconeDisciplina disciplina={disciplina} />
                      <h3>{disciplina.nome}</h3>
                    </div>
                    {/* "\u00a0" é um espaço que mantém a altura quando não há descrição */}
                    <p className="disciplina-mini-descricao">{disciplina.descricao || "\u00a0"}</p>
                    <div className="disciplina-mini-progresso">
                      <span>Conteúdo revisado</span>
                      <span>{porcentagem}%</span>
                    </div>
                    <BarraProgresso porcentagem={porcentagem} cor={cor.texto} />
                  </article>
                );
              })}
            </div>

            {concluidasHoje > 0 && (
              <p className="mensagem-incentivo">
                <IconeCheck tamanho={13} />
                {concluidasHoje === 1
                  ? "Você já concluiu uma tarefa hoje. Cada avanço conta."
                  : `Você já concluiu ${concluidasHoje} tarefas hoje. Cada avanço conta.`}
              </p>
            )}
          </section>
        </div>

        {/* ================= COLUNA DA DIREITA ================= */}
        <aside className="painel-coluna">
          <MiniCalendario provas={proximasProvas} />

          <section className="card card-provas">
            <div className="card-cabecalho">
              <h2>Prepare-se com calma</h2>
              <Link href="/calendario" className="link-ver-todas">
                Ver todas
              </Link>
            </div>

            <Estado
              carregando={carregando}
              erro={erro}
              vazio={proximasProvas.length === 0}
              textoVazio="Nenhuma prova marcada."
            />

            <ul className="lista-provas">
              {proximasProvas.slice(0, 3).map((prova) => {
                const data = new Date(prova.prazo);
                const disciplina = disciplinaDaTarefa(prova);
                const cor = corDaDisciplina(disciplina?.cor);
                return (
                  <li key={prova.id}>
                    <div className="prova-data" style={{ background: cor.fundo }}>
                      <strong>{data.getDate()}</strong>
                      <span>{DIAS_SEMANA[data.getDay()].slice(0, 3)}</span>
                    </div>
                    <div>
                      <p className="prova-disciplina">{disciplina?.nome}</p>
                      <p className="prova-assunto">{prova.descricao}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Cronômetro de foco: o botão começa e pausa direto, sem abrir janela.
              É o mesmo cronômetro do menu lateral (ProvedorFoco). */}
          <section className={`card-hora-focar ${foco.fase === "descanso" ? "em-descanso" : ""}`}>
            <div>
              <h2>{tituloCardFoco(foco)}</h2>
              <p>
                {foco.emAndamento ? (
                  <>
                    <strong className="foco-tempo">{foco.tempoFormatado}</strong>{" "}
                    {foco.fase === "descanso" ? "de descanso" : "restantes"}
                  </>
                ) : (
                  foco.aviso || "25 min só para o que importa."
                )}
              </p>
            </div>
            <button
              type="button"
              className="botao-play"
              onClick={foco.rodando ? foco.pausar : foco.iniciar}
              aria-label={foco.rodando ? "Pausar" : foco.emAndamento ? "Continuar" : "Começar foco"}
            >
              {foco.rodando ? <IconePausa /> : <IconePlay />}
            </button>
          </section>
        </aside>
      </div>
    </>
  );
}

// ---------------------------------------------------------
// Componentes usados só nesta página
// ---------------------------------------------------------

// Card com um número grande (Tarefas para hoje, Próximas provas)
function CardNumero({ rotulo, valor, unidade, detalhe, destaque = false }) {
  return (
    <article className={`card card-numero ${destaque ? "destaque" : ""}`}>
      <p className="card-numero-rotulo">{rotulo}</p>
      <p className="card-numero-valor">
        {valor} <span>{unidade}</span>
      </p>
      <p className="card-numero-detalhe">{detalhe}</p>
    </article>
  );
}

// Título do card "Hora de focar?" conforme a fase do cronômetro
function tituloCardFoco(foco) {
  if (!foco.emAndamento) return "Hora de focar?";
  if (foco.fase === "descanso") return foco.rodando ? "Hora de descansar" : "Descanso pausado";
  return foco.rodando ? "Focando agora" : "Foco pausado";
}

// "na quarta", "no sábado", "hoje", "amanhã"
function textoDiaDaSemana(data) {
  const dias = diasAte(data);
  if (dias === 0) return "hoje";
  if (dias === 1) return "amanhã";
  const nome = DIAS_SEMANA[new Date(data).getDay()].split("-")[0]; // "quarta-feira" → "quarta"
  // sábado e domingo são masculinos: "no sábado"; os outros, "na segunda"
  return nome === "sábado" || nome === "domingo" ? `no ${nome}` : `na ${nome}`;
}

// Calendário pequeno da direita. Dias com prova ficam destacados.
function MiniCalendario({ provas }) {
  const hoje = new Date();
  // Mês exibido (pode mudar com as setinhas)
  const [mesExibido, setMesExibido] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1));

  const ano = mesExibido.getFullYear();
  const mes = mesExibido.getMonth();
  const dias = gerarDiasDoCalendario(ano, mes, true); // começa na segunda, como no protótipo

  // Corta a última semana se ela for inteira do próximo mês
  const diasVisiveis = dias.slice(35).every((d) => !d.doMesAtual) ? dias.slice(0, 35) : dias;

  const temProva = (data) => provas.some((p) => mesmoDia(p.prazo, data));
  const mudarMes = (quantidade) => setMesExibido(new Date(ano, mes + quantidade, 1));

  return (
    <section className="card mini-calendario">
      <div className="card-cabecalho">
        <h2>
          {NOMES_MESES[mes]} {ano}
        </h2>
        <div className="mini-calendario-setas">
          <button type="button" onClick={() => mudarMes(-1)} aria-label="Mês anterior">
            <IconeSetaEsquerda tamanho={14} />
          </button>
          <button type="button" onClick={() => mudarMes(1)} aria-label="Próximo mês">
            <IconeSetaDireita tamanho={14} />
          </button>
        </div>
      </div>

      <div className="mini-calendario-grade">
        {["S", "T", "Q", "Q", "S", "S", "D"].map((letra, i) => (
          <span key={i} className="mini-calendario-semana">
            {letra}
          </span>
        ))}
        {diasVisiveis.map(({ data }) => {
          const classes = ["mini-calendario-dia"];
          if (mesmoDia(data, hoje)) classes.push("hoje");
          else if (temProva(data)) classes.push("com-prova");
          return (
            <span key={data.toISOString()} className={classes.join(" ")}>
              {data.getDate()}
            </span>
          );
        })}
      </div>

      <p className="mini-calendario-rodape">
        <span>{hoje.getDate()}</span> Hoje, {DIAS_SEMANA[hoje.getDay()]}
      </p>
    </section>
  );
}
