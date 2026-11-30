// =========================================================
// /tarefas — Minhas tarefas
// =========================================================
"use client";

import { useState } from "react";
import BarraTopo from "@/components/BarraTopo";
import { useDados } from "@/components/ProvedorDados";
import { CabecalhoPagina, EtiquetaPrioridade, Estado, Aba } from "@/components/Pecas";
import MenuAcoes from "@/components/MenuAcoes";
import { Seletor } from "@/components/Seletores";
import { IconeSetaCima, IconeCheck } from "@/components/Icones";
import { diasAte, formatarPrazo, formatarDiaMes } from "@/lib/datas";

export default function PaginaTarefas() {
  const {
    tarefas, tarefasDaBusca, busca, disciplinas, carregando, erro,
    alternarConcluida, disciplinaDaTarefa, abrirNovaTarefa, abrirEdicao,
  } = useDados();

  // Filtros escolhidos pelo usuário
  const [status, setStatus] = useState("todas"); // "todas" | "pendentes" | "concluidas"
  const [disciplinaId, setDisciplinaId] = useState(""); // "" = todas
  const [ordemCrescente, setOrdemCrescente] = useState(true);

  // Contadores das abas
  const pendentes = tarefas.filter((t) => !t.concluida);
  const concluidas = tarefas.filter((t) => t.concluida);

  // 1) filtra pelo status (aba)
  let lista = status === "pendentes" ? pendentes : status === "concluidas" ? concluidas : tarefas;

  // 2) filtra pela busca do topo (se tiver algo digitado)
  lista = lista.filter((t) => tarefasDaBusca.includes(t));

  // 3) filtra pela disciplina (caixa de seleção)
  if (disciplinaId) {
    lista = lista.filter((t) => t.disciplinaId === Number(disciplinaId));
  }

  // 4) ordena: pendentes primeiro, depois por prazo.
  // [...lista] faz uma cópia, porque .sort() altera a lista original.
  lista = [...lista].sort((a, b) => {
    if (a.concluida !== b.concluida) return a.concluida ? 1 : -1;
    const diferenca = new Date(a.prazo) - new Date(b.prazo);
    return ordemCrescente ? diferenca : -diferenca;
  });

  return (
    <>
      <BarraTopo pagina="Minhas tarefas" />
      <CabecalhoPagina
        titulo="Minhas tarefas"
        subtitulo="Tudo o que você precisa fazer, um passo de cada vez."
        textoBotao="Nova tarefa"
        aoClicarBotao={abrirNovaTarefa}
      />

      <section className="card card-tabela">
        <div className="tabela-filtros">
          <div className="abas" role="tablist">
            <Aba ativa={status === "todas"} onClick={() => setStatus("todas")}>
              Todas · {tarefas.length}
            </Aba>
            <Aba ativa={status === "pendentes"} onClick={() => setStatus("pendentes")}>
              Pendentes · {pendentes.length}
            </Aba>
            <Aba ativa={status === "concluidas"} onClick={() => setStatus("concluidas")}>
              Concluídas · {concluidas.length}
            </Aba>
          </div>

          {/* Seletor próprio (components/Seletores.js), no lugar do <select> */}
          <Seletor
            id="filtro-disciplina"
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

        <table className="tabela-tarefas">
          <thead>
            <tr>
              <th className="coluna-check"><span className="somente-leitor-tela">Concluída</span></th>
              <th>Tarefa</th>
              <th className="coluna-disciplina">Disciplina</th>
              <th className="coluna-prazo">Prazo</th>
              <th className="coluna-prioridade">Prioridade</th>
              <th className="coluna-acoes"><span className="somente-leitor-tela">Ações</span></th>
            </tr>
          </thead>
          <tbody>
            {!carregando &&
              lista.map((tarefa) => {
                const ehHoje = diasAte(tarefa.prazo) === 0;
                return (
                  <tr key={tarefa.id} className={tarefa.concluida ? "concluida" : ""}>
                    <td className="coluna-check">
                      <input
                        type="checkbox"
                        className="caixa-selecao"
                        checked={tarefa.concluida}
                        onChange={() => alternarConcluida(tarefa)}
                        aria-label={`Concluir: ${tarefa.titulo}`}
                      />
                    </td>
                    <td>
                      {/* Clicar no título abre a edição */}
                      <button type="button" className="botao-texto" onClick={() => abrirEdicao(tarefa)}>
                        <span className="tabela-titulo">{tarefa.titulo}</span>
                        <span className="tabela-descricao">{tarefa.descricao}</span>
                      </button>
                    </td>
                    <td className="coluna-disciplina">{disciplinaDaTarefa(tarefa)?.nome}</td>
                    <td className={`coluna-prazo ${ehHoje && !tarefa.concluida ? "prazo-hoje" : ""}`}>
                      {tarefa.concluida
                        ? "Concluída"
                        : ehHoje
                          ? formatarPrazo(tarefa.prazo)
                          : formatarDiaMes(tarefa.prazo)}
                    </td>
                    <td className="coluna-prioridade">
                      <EtiquetaPrioridade prioridade={tarefa.prioridade} concluida={tarefa.concluida} />
                    </td>
                    <td className="coluna-acoes">
                      <MenuAcoes tarefa={tarefa} />
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>

        <Estado
          carregando={carregando}
          erro={erro}
          vazio={lista.length === 0}
          textoVazio={
            busca
              ? `Nenhuma tarefa encontrada para “${busca}”.`
              : "Nenhuma tarefa encontrada com esses filtros."
          }
        />

        <div className="tabela-rodape">
          <span>{lista.length} tarefas no total</span>
          <button type="button" onClick={() => setOrdemCrescente(!ordemCrescente)}>
            Ordenadas por prazo{" "}
            <IconeSetaCima tamanho={11} style={{ transform: ordemCrescente ? "none" : "rotate(180deg)" }} />
          </button>
        </div>
      </section>

      {concluidas.length > 0 && (
        <p className="mensagem-incentivo">
          <IconeCheck tamanho={13} />
          {concluidas.length === 1
            ? "1 tarefa concluída. Cada avanço conta!"
            : `${concluidas.length} tarefas concluídas. Cada avanço conta!`}
        </p>
      )}
    </>
  );
}

