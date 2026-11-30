// =========================================================
// /progresso — Meu progresso
// ---------------------------------------------------------
// ⚠️ Esta tela NÃO existia no protótipo do Figma. Foi criada no
// mesmo visual, usando só os dados que a API já fornece:
// tarefas e disciplinas.
// =========================================================
"use client";

import { useState } from "react";
import BarraTopo from "@/components/BarraTopo";
import { useDados } from "@/components/ProvedorDados";
import { CabecalhoPagina, IconeDisciplina, BarraProgresso, Estado } from "@/components/Pecas";
import { IconeCheck } from "@/components/Icones";
import { inicioDoDia, somarDias, diasAte, MESES_CURTOS, DIAS_SEMANA } from "@/lib/datas";

const doisDigitos = (n) => String(n).padStart(2, "0");

export default function PaginaProgresso() {
  const { tarefas, disciplinas, carregando, erro, disciplinaDaTarefa } = useDados();

  // ---------- Números gerais ----------
  const total = tarefas.length;
  const concluidas = tarefas.filter((t) => t.concluida).length;
  const taxa = total ? Math.round((concluidas / total) * 100) : 0;

  // ---------- Entregas por semana (3 semanas atrás até 2 à frente) ----------
  // A semana começa no domingo, como no Calendário.
  const hoje = inicioDoDia(new Date());
  const inicioDestaSemana = somarDias(hoje, -hoje.getDay());
  const semanas = [-3, -2, -1, 0, 1, 2].map((deslocamento) => {
    const inicio = somarDias(inicioDestaSemana, deslocamento * 7);
    const fim = somarDias(inicio, 7); // começo da semana seguinte
    // Tarefas cujo prazo cai dentro desta semana
    const daSemana = tarefas.filter((t) => {
      const prazo = new Date(t.prazo);
      return prazo >= inicio && prazo < fim;
    });
    const ultimoDia = somarDias(inicio, 6);
    return {
      chave: inicio.toISOString(),
      rotulo:
        inicio.getMonth() === ultimoDia.getMonth()
          ? `${inicio.getDate()}–${ultimoDia.getDate()} ${MESES_CURTOS[inicio.getMonth()]}`
          : `${inicio.getDate()} ${MESES_CURTOS[inicio.getMonth()]}–${ultimoDia.getDate()} ${MESES_CURTOS[ultimoDia.getMonth()]}`,
      atual: deslocamento === 0,
      passada: deslocamento < 0,
      concluidas: daSemana.filter((t) => t.concluida).length,
      pendentes: daSemana.filter((t) => !t.concluida).length,
    };
  });

  // ---------- Por disciplina ----------
  const porDisciplina = disciplinas
    .map((d) => {
      const daDisciplina = tarefas.filter((t) => t.disciplinaId === d.id);
      const feitas = daDisciplina.filter((t) => t.concluida).length;
      return {
        disciplina: d,
        total: daDisciplina.length,
        feitas,
        porcentagem: daDisciplina.length ? Math.round((feitas / daDisciplina.length) * 100) : 0,
      };
    })
    .sort((a, b) => b.porcentagem - a.porcentagem || a.disciplina.nome.localeCompare(b.disciplina.nome, "pt-BR"));

  // ---------- Pendências por prioridade ----------
  const pendentes = tarefas.filter((t) => !t.concluida);
  const atrasadas = pendentes.filter((t) => diasAte(t.prazo) < 0).length;
  const prioridades = [
    { chave: "alta", rotulo: "Alta", quantidade: pendentes.filter((t) => t.prioridade === "alta").length },
    { chave: "media", rotulo: "Média", quantidade: pendentes.filter((t) => t.prioridade === "media").length },
    { chave: "baixa", rotulo: "Baixa", quantidade: pendentes.filter((t) => t.prioridade === "baixa").length },
  ];
  const maiorPrioridade = Math.max(1, ...prioridades.map((p) => p.quantidade));

  // ---------- Provas ----------
  const provas = tarefas.filter((t) => t.tipo === "prova");
  const proximasProvas = provas
    .filter((t) => diasAte(t.prazo) >= 0)
    .sort((a, b) => new Date(a.prazo) - new Date(b.prazo));
  const provasRealizadas = provas.length - proximasProvas.length;

  return (
    <>
      <BarraTopo pagina="Meu progresso" />
      <CabecalhoPagina
        titulo="Meu progresso"
        subtitulo="Veja o quanto você já avançou. Cada passo conta."
      />

      <Estado carregando={carregando} erro={erro} />

      {!carregando && !erro && (
        <>
          {/* ---------- 4 números principais ---------- */}
          <section className="numeros numeros-2" aria-label="Resumo do progresso">
            <CardNumero rotulo="Tarefas concluídas" valor={doisDigitos(concluidas)} unidade={`de ${total}`}
              detalhe={`${total - concluidas} ainda pendentes`} />
            <CardNumero rotulo="Taxa de conclusão" valor={`${taxa}%`} unidade="do total"
              detalhe={taxa >= 50 ? "Mais da metade feita!" : "Um passo de cada vez"} />
          </section>

          <div className="painel-grade">
            {/* ================= ESQUERDA ================= */}
            <div className="painel-coluna">
              <section className="card">
                <div className="card-cabecalho">
                  <h2>Entregas por semana</h2>
                  <Legenda />
                </div>
                <GraficoSemanas semanas={semanas} />
              </section>

              <section className="card">
                <div className="card-cabecalho">
                  <h2>Por disciplina</h2>
                </div>
                <ul className="lista-progresso-disciplinas">
                  {porDisciplina.map(({ disciplina, total, feitas, porcentagem }) => (
                    <li key={disciplina.id}>
                      <IconeDisciplina disciplina={disciplina} tamanho={30} />
                      <div className="progresso-disciplina-info">
                        <div className="progresso-disciplina-linha">
                          <strong>{disciplina.nome}</strong>
                          <span>
                            {total ? `${feitas} de ${total} · ${porcentagem}%` : "Nenhuma tarefa ainda"}
                          </span>
                        </div>
                        <BarraProgresso porcentagem={porcentagem} />
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* ================= DIREITA ================= */}
            <aside className="painel-coluna">
              <section className="card">
                <div className="card-cabecalho">
                  <h2>O que falta fazer</h2>
                </div>
                <p className="texto-apoio">
                  {pendentes.length} {pendentes.length === 1 ? "tarefa pendente" : "tarefas pendentes"}
                  {atrasadas > 0 && (
                    <>
                      {" "}· <strong className="texto-atrasadas">{atrasadas} com prazo vencido</strong>
                    </>
                  )}
                </p>
                <ul className="lista-prioridades">
                  {prioridades.map((p) => (
                    <li key={p.chave}>
                      <span className={`etiqueta ${p.chave}`}>{p.rotulo}</span>
                      <div className="prioridade-trilho" aria-hidden="true">
                        <span
                          className={`prioridade-barra ${p.chave}`}
                          style={{ width: `${(p.quantidade / maiorPrioridade) * 100}%` }}
                        />
                      </div>
                      <strong>{p.quantidade}</strong>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="card">
                <div className="card-cabecalho">
                  <h2>Provas e avaliações</h2>
                </div>
                <p className="texto-apoio">
                  {proximasProvas.length} pela frente · {provasRealizadas} já realizadas
                </p>
                <ul className="lista-proximas-provas">
                  {proximasProvas.slice(0, 4).map((prova) => {
                    const dias = diasAte(prova.prazo);
                    const data = new Date(prova.prazo);
                    return (
                      <li key={prova.id}>
                        <div>
                          <strong>{prova.titulo}</strong>
                          <span>
                            {disciplinaDaTarefa(prova)?.nome} · {DIAS_SEMANA[data.getDay()].split("-")[0]},{" "}
                            {data.getDate()} {MESES_CURTOS[data.getMonth()]}
                          </span>
                        </div>
                        <span className={`contagem-dias ${dias <= 3 ? "perto" : ""}`}>
                          {dias === 0 ? "hoje" : dias === 1 ? "amanhã" : `em ${dias} dias`}
                        </span>
                      </li>
                    );
                  })}
                </ul>
                {proximasProvas.length === 0 && <p className="estado">Nenhuma prova marcada.</p>}
              </section>
            </aside>
          </div>

          {concluidas > 0 && (
            <p className="mensagem-incentivo">
              <IconeCheck tamanho={13} />
              Você já concluiu {concluidas} {concluidas === 1 ? "tarefa" : "tarefas"}. Cada avanço conta!
            </p>
          )}
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------
// Componentes usados só nesta página
// ---------------------------------------------------------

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

function Legenda() {
  return (
    <ul className="grafico-legenda">
      <li><span className="amostra concluidas" /> Concluídas</li>
      <li><span className="amostra pendentes" /> Pendentes</li>
    </ul>
  );
}

// Gráfico de barras empilhadas: em cada semana, concluídas embaixo
// e pendentes em cima. Feito só com HTML e CSS (sem biblioteca).
function GraficoSemanas({ semanas }) {
  const [emFoco, setEmFoco] = useState(null); // semana com o mouse em cima

  const maior = Math.max(1, ...semanas.map((s) => s.concluidas + s.pendentes));
  // Altura de cada tarefa no gráfico (em %), deixando espaço para o número em cima
  const escala = (quantidade) => (quantidade / maior) * 82;

  return (
    <div className="grafico-semanas">
      {/* Tabela escondida: os mesmos dados para leitores de tela */}
      <table className="somente-leitor-tela">
        <caption>Tarefas por semana, pelo prazo</caption>
        <thead>
          <tr><th>Semana</th><th>Concluídas</th><th>Pendentes</th></tr>
        </thead>
        <tbody>
          {semanas.map((s) => (
            <tr key={s.chave}><td>{s.rotulo}</td><td>{s.concluidas}</td><td>{s.pendentes}</td></tr>
          ))}
        </tbody>
      </table>

      <div className="grafico-area" aria-hidden="true">
        {/* Linha de base */}
        <span className="grafico-base" />

        {semanas.map((s) => {
          const totalSemana = s.concluidas + s.pendentes;
          return (
            <div
              key={s.chave}
              className={`grafico-coluna ${s.atual ? "atual" : ""}`}
              onMouseEnter={() => setEmFoco(s.chave)}
              onMouseLeave={() => setEmFoco(null)}
            >
              <div className="grafico-pilha">
                <span className="grafico-total">{totalSemana > 0 ? totalSemana : ""}</span>
                {s.pendentes > 0 && (
                  <span className="grafico-barra pendentes" style={{ height: `${escala(s.pendentes)}%` }} />
                )}
                {s.concluidas > 0 && (
                  <span className="grafico-barra concluidas" style={{ height: `${escala(s.concluidas)}%` }} />
                )}
              </div>
              <span className="grafico-rotulo">{s.atual ? "Esta semana" : s.rotulo}</span>

              {/* Caixinha que aparece ao passar o mouse */}
              {emFoco === s.chave && (
                <div className="grafico-dica">
                  <strong>{s.rotulo}</strong>
                  <span>
                    <i className="amostra concluidas" /> {s.concluidas} {s.concluidas === 1 ? "concluída" : "concluídas"}
                  </span>
                  <span>
                    <i className="amostra pendentes" /> {s.pendentes} {s.pendentes === 1 ? "pendente" : "pendentes"}
                    {s.passada && s.pendentes > 0 ? " (atrasadas)" : ""}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <p className="grafico-nota">Cada barra soma as tarefas com prazo naquela semana.</p>
    </div>
  );
}
