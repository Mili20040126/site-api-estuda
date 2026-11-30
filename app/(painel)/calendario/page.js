// =========================================================
// /calendario — Calendário do mês com as tarefas de cada dia
// =========================================================
"use client";

import { useState } from "react";
import BarraTopo from "@/components/BarraTopo";
import { Seletor } from "@/components/Seletores";
import { useDados } from "@/components/ProvedorDados";
import { CabecalhoPagina, EtiquetaPrioridade, Estado } from "@/components/Pecas";
import { IconeSetaEsquerda, IconeSetaDireita } from "@/components/Icones";
import { NOMES_MESES, mesmoDia, formatarHora, gerarDiasDoCalendario } from "@/lib/datas";

const CABECALHO_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MAXIMO_POR_DIA = 2; // a partir daí aparece "+1 mais"

export default function PaginaCalendario() {
  const {
    tarefas, tarefasDaBusca, disciplinas, carregando, erro,
    alternarConcluida, disciplinaDaTarefa, abrirNovaTarefa, abrirEdicao,
  } = useDados();

  const hoje = new Date();
  const [mesExibido, setMesExibido] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1));
  const [disciplinaId, setDisciplinaId] = useState("");

  const ano = mesExibido.getFullYear();
  const mes = mesExibido.getMonth();
  const dias = gerarDiasDoCalendario(ano, mes); // começa no domingo, como no protótipo
  // Se a última semana for toda do mês seguinte, não mostramos ela
  const diasVisiveis = dias.slice(35).every((d) => !d.doMesAtual) ? dias.slice(0, 35) : dias;

  // Aplica a busca do topo e o filtro de disciplina
  const tarefasFiltradas = disciplinaId
    ? tarefasDaBusca.filter((t) => t.disciplinaId === Number(disciplinaId))
    : tarefasDaBusca;

  // Tarefas de um dia, em ordem de horário
  const tarefasDoDia = (data) =>
    tarefasFiltradas
      .filter((t) => mesmoDia(t.prazo, data))
      .sort((a, b) => new Date(a.prazo) - new Date(b.prazo));

  const tarefasDeHoje = tarefas
    .filter((t) => mesmoDia(t.prazo, hoje))
    .sort((a, b) => new Date(a.prazo) - new Date(b.prazo));
  const concluidasHoje = tarefasDeHoje.filter((t) => t.concluida).length;

  const mudarMes = (quantidade) => setMesExibido(new Date(ano, mes + quantidade, 1));
  const irParaHoje = () => setMesExibido(new Date(hoje.getFullYear(), hoje.getMonth(), 1));

  return (
    <>
      <BarraTopo pagina="Calendário" />
      <CabecalhoPagina
        titulo="Calendário"
        subtitulo="Veja seus prazos do mês e planeje cada dia."
        textoBotao="Nova tarefa"
        aoClicarBotao={abrirNovaTarefa}
      />

      <div className="grade-com-painel">
        <section className="card calendario">
          <div className="calendario-topo">
            <div className="calendario-mes">
              <button type="button" className="botao-seta" onClick={() => mudarMes(-1)} aria-label="Mês anterior">
                <IconeSetaEsquerda tamanho={16} />
              </button>
              <h2>
                {NOMES_MESES[mes]} de {ano}
              </h2>
              <button type="button" className="botao-seta" onClick={() => mudarMes(1)} aria-label="Próximo mês">
                <IconeSetaDireita tamanho={16} />
              </button>
            </div>

            <div className="calendario-acoes">
              <button type="button" className="botao-secundario" onClick={irParaHoje}>
                Hoje
              </button>
              <Seletor
                id="filtro-disciplina-calendario"
                variante="filtro"
                rotulo="Filtrar por disciplina"
                valor={disciplinaId}
                opcoes={[
                  { valor: "", rotulo: "Todas as disciplinas" },
                  ...disciplinas.map((d) => ({ valor: String(d.id), rotulo: d.nome })),
                ]}
                aoMudar={setDisciplinaId}
              />
            </div>
          </div>

          <div className="calendario-semana">
            {CABECALHO_SEMANA.map((dia) => (
              <span key={dia}>{dia}</span>
            ))}
          </div>

          <div className="calendario-grade">
            {diasVisiveis.map(({ data, doMesAtual }) => {
              const lista = tarefasDoDia(data);
              const ehHoje = mesmoDia(data, hoje);
              const classes = ["calendario-dia"];
              if (!doMesAtual) classes.push("fora-do-mes");
              if (ehHoje) classes.push("hoje");

              return (
                <div key={data.toISOString()} className={classes.join(" ")}>
                  <span className="calendario-numero">{data.getDate()}</span>
                  {/* Cada etiqueta é um botão: clicar abre a edição da tarefa */}
                  {lista.slice(0, MAXIMO_POR_DIA).map((tarefa) => (
                    <button
                      type="button"
                      key={tarefa.id}
                      className={`calendario-tarefa ${tarefa.concluida ? "feita" : tarefa.prioridade}`}
                      title={`${tarefa.titulo} — ${disciplinaDaTarefa(tarefa)?.nome ?? ""}`}
                      onClick={() => abrirEdicao(tarefa)}
                    >
                      {tarefa.titulo}
                    </button>
                  ))}
                  {lista.length > MAXIMO_POR_DIA && (
                    <span className="calendario-mais">+{lista.length - MAXIMO_POR_DIA} mais</span>
                  )}
                </div>
              );
            })}
          </div>

          <ul className="calendario-legenda">
            <li><span className="ponto alta" /> Alta</li>
            <li><span className="ponto media" /> Média</li>
            <li><span className="ponto baixa" /> Baixa</li>
            <li><span className="ponto feita" /> Concluída</li>
          </ul>

          <Estado carregando={carregando} erro={erro} />
        </section>

        {/* Painel da direita: tarefas de hoje */}
        <aside className="card painel-lateral">
          <h2>Hoje</h2>
          <p className="painel-lateral-subtitulo">
            {hoje.getDate()} de {NOMES_MESES[hoje.getMonth()].toLowerCase()} · {concluidasHoje} de{" "}
            {tarefasDeHoje.length} concluídas
          </p>

          <Estado
            carregando={carregando}
            erro={erro}
            vazio={tarefasDeHoje.length === 0}
            textoVazio="Nenhuma tarefa para hoje."
          />

          <ul className="lista-tarefas">
            {tarefasDeHoje.map((tarefa) => (
              <li key={tarefa.id} className={`item-tarefa ${tarefa.concluida ? "concluida" : ""}`}>
                <input
                  type="checkbox"
                  className="caixa-selecao"
                  checked={tarefa.concluida}
                  onChange={() => alternarConcluida(tarefa)}
                  aria-label={`Concluir: ${tarefa.titulo}`}
                />
                <div className="item-tarefa-textos">
                  <p className="item-tarefa-titulo">{tarefa.titulo}</p>
                  <p className="item-tarefa-info">
                    {disciplinaDaTarefa(tarefa)?.nome} · {formatarHora(tarefa.prazo)}
                  </p>
                </div>
                <EtiquetaPrioridade prioridade={tarefa.prioridade} concluida={tarefa.concluida} />
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
