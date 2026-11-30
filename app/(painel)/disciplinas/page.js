// =========================================================
// /disciplinas — Disciplinas e o andamento de cada uma
// =========================================================
"use client";

import { useState } from "react";
import BarraTopo from "@/components/BarraTopo";
import { Seletor } from "@/components/Seletores";
import { useDados } from "@/components/ProvedorDados";
import {
  CabecalhoPagina, EtiquetaPrioridade, IconeDisciplina, BarraProgresso, Estado, Aba,
} from "@/components/Pecas";
import { formatarPrazo } from "@/lib/datas";

export default function PaginaDisciplinas() {
  const {
    tarefas, disciplinas, carregando, erro, busca, combinaComBusca,
    alternarConcluida, abrirNovaDisciplina,
  } = useDados();

  const [filtro, setFiltro] = useState("todas"); // "todas" | "andamento" | "concluidas"
  const [ordem, setOrdem] = useState("alfabetica"); // "alfabetica" | "prazo"
  const [idSelecionada, setIdSelecionada] = useState(null);

  // Para cada disciplina, juntamos as tarefas dela (relacionamento 1 disciplina → N tarefas)
  const resumos = disciplinas.map((disciplina) => {
    const daDisciplina = tarefas.filter((t) => t.disciplinaId === disciplina.id);
    const pendentes = daDisciplina
      .filter((t) => !t.concluida)
      .sort((a, b) => new Date(a.prazo) - new Date(b.prazo));
    return {
      disciplina,
      total: daDisciplina.length,
      feitas: daDisciplina.length - pendentes.length,
      pendentes,
      proxima: pendentes[0], // a tarefa pendente com prazo mais próximo
    };
  });

  // "Concluída" = tem tarefas e nenhuma está pendente.
  // Disciplina sem nenhuma tarefa ainda conta como "em andamento".
  const concluidas = resumos.filter((r) => r.total > 0 && r.pendentes.length === 0);
  const emAndamento = resumos.filter((r) => !concluidas.includes(r));

  let lista = filtro === "andamento" ? emAndamento : filtro === "concluidas" ? concluidas : resumos;

  // Busca do topo: filtra pelo nome da disciplina
  lista = lista.filter((r) => combinaComBusca(r.disciplina.nome));

  lista = [...lista].sort((a, b) => {
    if (ordem === "prazo") {
      // Quem não tem próxima tarefa vai para o final
      if (!a.proxima) return 1;
      if (!b.proxima) return -1;
      return new Date(a.proxima.prazo) - new Date(b.proxima.prazo);
    }
    // localeCompare compara textos respeitando acentos (Física antes de Geografia)
    return a.disciplina.nome.localeCompare(b.disciplina.nome, "pt-BR");
  });

  // Disciplina mostrada no painel da direita.
  // Se o usuário ainda não clicou em nenhuma, usamos a primeira com pendências.
  const selecionada =
    resumos.find((r) => r.disciplina.id === idSelecionada) || emAndamento[0] || resumos[0];

  return (
    <>
      <BarraTopo pagina="Disciplinas" textoBusca="Buscar disciplinas..." />
      <CabecalhoPagina
        titulo="Disciplinas"
        subtitulo="Veja o andamento de cada matéria e o que falta entregar."
        textoBotao="Nova disciplina"
        aoClicarBotao={abrirNovaDisciplina}
      />

      <div className="grade-com-painel">
        <section className="card">
          <div className="tabela-filtros">
            <div className="abas" role="tablist">
              <Aba ativa={filtro === "todas"} onClick={() => setFiltro("todas")}>
                Todas · {resumos.length}
              </Aba>
              <Aba ativa={filtro === "andamento"} onClick={() => setFiltro("andamento")}>
                Em andamento · {emAndamento.length}
              </Aba>
              <Aba ativa={filtro === "concluidas"} onClick={() => setFiltro("concluidas")}>
                Concluídas · {concluidas.length}
              </Aba>
            </div>

            <Seletor
              id="ordem-disciplinas"
              variante="filtro"
              rotulo="Ordenar disciplinas"
              valor={ordem}
              opcoes={[
                { valor: "alfabetica", rotulo: "Ordem alfabética" },
                { valor: "prazo", rotulo: "Próximo prazo" },
              ]}
              aoMudar={setOrdem}
            />
          </div>

          <Estado
            carregando={carregando}
            erro={erro}
            vazio={lista.length === 0}
            textoVazio={busca ? `Nenhuma disciplina encontrada para “${busca}”.` : "Nenhuma disciplina aqui."}
          />

          <div className="grade-disciplinas">
            {lista.map(({ disciplina, total, feitas, proxima }) => {
              const porcentagem = total ? Math.round((feitas / total) * 100) : 0;
              const ativa = selecionada?.disciplina.id === disciplina.id;
              return (
                // Usamos <button> para o card poder ser escolhido também pelo teclado
                <button
                  type="button"
                  key={disciplina.id}
                  className={`card-disciplina ${ativa ? "selecionada" : ""}`}
                  onClick={() => setIdSelecionada(disciplina.id)}
                  aria-pressed={ativa}
                >
                  <IconeDisciplina disciplina={disciplina} tamanho={36} />
                  <h3>{disciplina.nome}</h3>
                  <p className="card-disciplina-contagem">
                    {feitas} de {total} concluídas
                  </p>
                  <BarraProgresso porcentagem={porcentagem} />
                  <div className="card-disciplina-rodape">
                    {proxima ? (
                      <>
                        <span>
                          Próxima: <strong>{formatarPrazo(proxima.prazo)}</strong>
                        </span>
                        <EtiquetaPrioridade prioridade={proxima.prioridade} />
                      </>
                    ) : (
                      <span>{total > 0 ? "Tudo em dia" : "Nenhuma tarefa ainda"}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Painel da direita: pendências da disciplina selecionada */}
        {selecionada && (
          <aside className="card painel-lateral">
            <h2>{selecionada.disciplina.nome}</h2>
            <p className="painel-lateral-subtitulo">
              {selecionada.pendentes.length} pendentes de {selecionada.total}
            </p>

            {selecionada.pendentes.length === 0 && (
              <p className="estado">
                {selecionada.total > 0
                  ? "Tudo em dia nesta disciplina."
                  : "Nenhuma tarefa nesta disciplina ainda."}
              </p>
            )}

            <ul className="lista-tarefas">
              {selecionada.pendentes.map((tarefa) => (
                <li key={tarefa.id} className="item-tarefa">
                  <input
                    type="checkbox"
                    className="caixa-selecao"
                    checked={tarefa.concluida}
                    onChange={() => alternarConcluida(tarefa)}
                    aria-label={`Concluir: ${tarefa.titulo}`}
                  />
                  <div className="item-tarefa-textos">
                    <p className="item-tarefa-titulo">{tarefa.titulo}</p>
                    <p className="item-tarefa-info">{formatarPrazo(tarefa.prazo)}</p>
                  </div>
                  <EtiquetaPrioridade prioridade={tarefa.prioridade} />
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </>
  );
}
