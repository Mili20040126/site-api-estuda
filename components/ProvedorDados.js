// =========================================================
// ProvedorDados.js — busca os dados na API UMA vez e
// compartilha com todas as telas
// ---------------------------------------------------------
// Conceitos de React usados aqui:
//  - useState: guarda um valor que, quando muda, faz a tela
//    ser desenhada de novo.
//  - useEffect: roda um código depois que o componente
//    aparece na tela (aqui: buscar os dados na API).
//  - Context (createContext / useContext): um jeito de
//    "emprestar" dados para qualquer componente, sem precisar
//    passar de pai para filho um por um.
//
// Além dos dados, este arquivo guarda:
//  - as operações de criar / editar / excluir (CRUD);
//  - o texto da busca do topo;
//  - qual janela (modal) está aberta.
// =========================================================
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const DadosContext = createContext(null);

export function ProvedorDados({ children }) {
  const [tarefas, setTarefas] = useState([]);
  const [disciplinas, setDisciplinas] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // Texto digitado na busca do topo
  const [busca, setBusca] = useState("");

  // Janela aberta no momento. Exemplos:
  //   null                                  → nenhuma
  //   { tipo: "tarefa", tarefa: null }      → nova tarefa
  //   { tipo: "tarefa", tarefa: {...} }     → editar tarefa
  //   { tipo: "excluir", tarefa: {...} }    → confirmar exclusão
  //   { tipo: "disciplina" }                → nova disciplina
  //   { tipo: "foco" }                      → cronômetro de foco
  const [modal, setModal] = useState(null);

  // Busca tudo o que as telas precisam
  async function carregar() {
    setCarregando(true);
    setErro("");
    try {
      // Promise.all faz as 2 requisições AO MESMO TEMPO e espera as duas
      const [listaTarefas, listaDisciplinas] = await Promise.all([
        api.listarTarefas(),
        api.listarDisciplinas(),
      ]);
      setTarefas(listaTarefas);
      setDisciplinas(listaDisciplinas);
    } catch (e) {
      // Se a API falhar, guardamos a mensagem para mostrar na tela
      setErro(e.message);
    } finally {
      setCarregando(false);
    }
  }

  // "montado" fica true quando o componente já está no navegador.
  // Precisamos disso porque as telas usam a data de HOJE (relógio do
  // computador do usuário) e o localStorage, que só existem no navegador.
  // Sem isso, o Next.js poderia gerar o HTML com uma data diferente.
  const [montado, setMontado] = useState(false);

  // [] no final = rodar só uma vez, quando o site abre
  useEffect(() => {
    setMontado(true);
    carregar();
  }, []);

  // ---------------------------------------------------------
  // TAREFAS — criar, editar, concluir e excluir
  // ---------------------------------------------------------

  // Cria (POST) ou edita (PUT) uma tarefa. Se "id" vier, é edição.
  // Se a API recusar, o erro "sobe" para o formulário mostrar.
  async function salvarTarefa(dados, id) {
    if (id) {
      const atualizada = await api.atualizarTarefa(id, dados);
      setTarefas((lista) => lista.map((t) => (t.id === id ? atualizada : t)));
    } else {
      const nova = await api.criarTarefa(dados);
      setTarefas((lista) => [...lista, nova]);
    }
  }

  // DELETE na API e retira da lista
  async function excluirTarefa(id) {
    await api.excluirTarefa(id);
    setTarefas((lista) => lista.filter((t) => t.id !== id));
  }

  // Marca/desmarca uma tarefa como concluída (requisição PUT na API)
  async function alternarConcluida(tarefa) {
    const novoValor = !tarefa.concluida;

    // Atualização "otimista": muda na tela na hora, sem esperar a API,
    // para o clique parecer instantâneo.
    setTarefas((lista) =>
      lista.map((t) => (t.id === tarefa.id ? { ...t, concluida: novoValor } : t))
    );

    try {
      await api.atualizarTarefa(tarefa.id, { concluida: novoValor });
    } catch (e) {
      // Se a API recusar, desfazemos a mudança e avisamos
      setTarefas((lista) =>
        lista.map((t) => (t.id === tarefa.id ? { ...t, concluida: tarefa.concluida } : t))
      );
      alert("Não foi possível atualizar a tarefa: " + e.message);
    }
  }

  // ---------------------------------------------------------
  // DISCIPLINAS
  // ---------------------------------------------------------
  async function criarDisciplina(dados) {
    const nova = await api.criarDisciplina(dados);
    setDisciplinas((lista) => [...lista, nova]);
  }

  // ---------------------------------------------------------
  // Funções de apoio
  // ---------------------------------------------------------

  // Encontra a disciplina de uma tarefa pelo id (relacionamento Tarefa → Disciplina)
  function disciplinaDaTarefa(tarefa) {
    return disciplinas.find((d) => d.id === tarefa.disciplinaId);
  }

  // Diz se um texto combina com a busca. Ignora maiúsculas e acentos:
  // "historia" encontra "História".
  // "?? ''" porque a API pode devolver null (ex.: tarefa sem descrição).
  // \u0300-\u036f são os acentos que o normalize("NFD") separa das letras.
  function combinaComBusca(texto) {
    const normalizar = (t) => (t ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return normalizar(texto).includes(normalizar(busca.trim()));
  }

  // Tarefas que combinam com a busca (pelo título, descrição ou disciplina)
  const tarefasDaBusca = busca.trim()
    ? tarefas.filter(
        (t) =>
          combinaComBusca(t.titulo) ||
          combinaComBusca(t.descricao) ||
          combinaComBusca(disciplinaDaTarefa(t)?.nome)
      )
    : tarefas;

  // Atalhos para abrir e fechar as janelas
  const abrirNovaTarefa = () => setModal({ tipo: "tarefa", tarefa: null });
  const abrirEdicao = (tarefa) => setModal({ tipo: "tarefa", tarefa });
  const abrirExclusao = (tarefa) => setModal({ tipo: "excluir", tarefa });
  const abrirNovaDisciplina = () => setModal({ tipo: "disciplina" });
  const abrirFoco = () => setModal({ tipo: "foco" });
  const fecharModal = () => setModal(null);

  // Tudo o que estiver em "value" fica disponível para as telas
  return (
    <DadosContext.Provider
      value={{
        tarefas,
        tarefasDaBusca,
        disciplinas,
        carregando,
        erro,
        recarregar: carregar,
        salvarTarefa,
        excluirTarefa,
        alternarConcluida,
        criarDisciplina,
        disciplinaDaTarefa,
        busca,
        setBusca,
        combinaComBusca,
        modal,
        abrirNovaTarefa,
        abrirEdicao,
        abrirExclusao,
        abrirNovaDisciplina,
        abrirFoco,
        fecharModal,
      }}
    >
      {montado ? children : null}
    </DadosContext.Provider>
  );
}

// Atalho para as telas pegarem os dados: const { tarefas } = useDados();
export function useDados() {
  return useContext(DadosContext);
}
