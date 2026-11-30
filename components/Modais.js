// =========================================================
// Modais.js — todas as janelas do site em um lugar
// ---------------------------------------------------------
// Fica no layout do painel. Olha qual janela está aberta
// (estado "modal" do ProvedorDados) e mostra a certa:
//   - Nova / editar tarefa   (RF004, RF006, RF010)
//   - Confirmar exclusão     (RF007)
//   - Nova disciplina        (RF008)
//   - Cronômetro de foco
// =========================================================
"use client";

import { useState } from "react";
import Modal from "./Modal";
import { Campo, ErroFormulario } from "./Campos";
import { useDados } from "./ProvedorDados";
import { useFoco, MINUTOS_FOCO, MINUTOS_DESCANSO, FOCOS_ATE_DESCANSO_LONGO } from "./ProvedorFoco";
import { IconeDisciplina } from "./Pecas";
import { Seletor, SeletorData, SeletorHora } from "./Seletores";
import { IconePlay, IconePausa } from "./Icones";
import { validarTarefa, validarDisciplina, semErros } from "@/lib/validacao";
import { NOMES_CORES, ROTULOS_CORES, corDaDisciplina } from "@/lib/cores";
import { paraCampoData, paraCampoHora } from "@/lib/datas";

export default function Modais() {
  const { modal, fecharModal } = useDados();
  const tipo = modal?.tipo; // "?." evita erro quando modal é null

  return (
    <>
      <Modal
        aberto={tipo === "tarefa"}
        aoFechar={fecharModal}
        titulo={modal?.tarefa ? "Editar tarefa" : "Nova tarefa"}
        subtitulo={modal?.tarefa ? "Altere o que precisar e salve." : "Um passo de cada vez: o que vem a seguir?"}
      >
        <FormularioTarefa tarefa={modal?.tarefa} />
      </Modal>

      <Modal aberto={tipo === "excluir"} aoFechar={fecharModal} titulo="Excluir tarefa?" largura={440}>
        <ConfirmarExclusao tarefa={modal?.tarefa} />
      </Modal>

      <Modal
        aberto={tipo === "disciplina"}
        aoFechar={fecharModal}
        titulo="Nova disciplina"
        subtitulo="Organize suas tarefas por matéria."
        largura={460}
      >
        <FormularioDisciplina />
      </Modal>

      <Modal aberto={tipo === "foco"} aoFechar={fecharModal} titulo="Hora de focar" largura={420}>
        <CronometroFoco />
      </Modal>
    </>
  );
}

// ---------------------------------------------------------
// Formulário de tarefa (criar ou editar)
// ---------------------------------------------------------
function FormularioTarefa({ tarefa }) {
  const { disciplinas, salvarTarefa, fecharModal, abrirNovaDisciplina } = useDados();

  // Se é edição, preenche com os dados da tarefa. Se é nova, campos vazios.
  const [campos, setCampos] = useState({
    titulo: tarefa?.titulo ?? "",
    descricao: tarefa?.descricao ?? "",
    disciplinaId: tarefa?.disciplinaId ? String(tarefa.disciplinaId) : "",
    data: tarefa ? paraCampoData(tarefa.prazo) : paraCampoData(new Date()),
    hora: tarefa ? paraCampoHora(tarefa.prazo) : "18:00",
    prioridade: tarefa?.prioridade ?? "media",
    tipo: tarefa?.tipo ?? "tarefa",
  });
  const [erros, setErros] = useState({});
  const [erroApi, setErroApi] = useState("");
  const [enviando, setEnviando] = useState(false);

  function aoDigitar(e) {
    definir(e.target.name, e.target.value);
  }

  // Usado pelos seletores próprios, que devolvem só o valor (não um evento)
  function definir(nome, valor) {
    setCampos((atuais) => ({ ...atuais, [nome]: valor }));
    // Apaga o erro do campo que a pessoa está corrigindo
    setErros((anteriores) => ({ ...anteriores, [nome]: undefined }));
  }

  async function aoEnviar(e) {
    e.preventDefault();
    setErroApi("");

    const novosErros = validarTarefa(campos);
    setErros(novosErros);
    if (!semErros(novosErros)) return;

    // Monta o objeto no formato que a API espera
    const dados = {
      titulo: campos.titulo.trim(),
      descricao: campos.descricao.trim(),
      disciplinaId: Number(campos.disciplinaId),
      // Junta data + hora e converte para o formato ISO (ex.: 2026-11-23T17:00:00.000Z)
      prazo: new Date(`${campos.data}T${campos.hora}`).toISOString(),
      prioridade: campos.prioridade,
      tipo: campos.tipo,
    };

    setEnviando(true);
    try {
      await salvarTarefa(dados, tarefa?.id); // com id = PUT, sem id = POST
      fecharModal();
    } catch (erro) {
      setErroApi(erro.message);
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={aoEnviar} noValidate className="formulario">
      <ErroFormulario mensagem={erroApi} />

      <Campo id="titulo" rotulo="Título" erro={erros.titulo}>
        <input id="titulo" name="titulo" className="campo-input" autoFocus
          placeholder="Ex.: Lista de exercícios — funções"
          value={campos.titulo} onChange={aoDigitar} aria-invalid={Boolean(erros.titulo)} />
      </Campo>

      <Campo id="descricao" rotulo="Descrição (opcional)" erro={erros.descricao}>
        <input id="descricao" name="descricao" className="campo-input"
          placeholder="Ex.: 12 questões para praticar"
          value={campos.descricao} onChange={aoDigitar} aria-invalid={Boolean(erros.descricao)} />
      </Campo>

      <div className="formulario-linha">
        <Campo
          id="disciplinaId"
          rotulo="Disciplina"
          erro={erros.disciplinaId}
          dica={
            disciplinas.length === 0 && (
              // Conta nova ainda não tem disciplinas: toda tarefa precisa de uma
              <>
                Você ainda não tem disciplinas.{" "}
                <button type="button" className="botao-texto-link" onClick={abrirNovaDisciplina}>
                  Criar disciplina
                </button>
              </>
            )
          }
        >
          <Seletor
            id="disciplinaId"
            valor={campos.disciplinaId}
            opcoes={disciplinas.map((d) => ({ valor: String(d.id), rotulo: d.nome }))}
            aoMudar={(valor) => definir("disciplinaId", valor)}
            invalido={Boolean(erros.disciplinaId)}
          />
        </Campo>

        <Campo id="tipo" rotulo="Tipo">
          <Seletor
            id="tipo"
            valor={campos.tipo}
            opcoes={[
              { valor: "tarefa", rotulo: "Tarefa" },
              { valor: "prova", rotulo: "Prova ou avaliação" },
            ]}
            aoMudar={(valor) => definir("tipo", valor)}
          />
        </Campo>
      </div>

      <div className="formulario-linha">
        <Campo id="data" rotulo="Data" erro={erros.data}>
          <SeletorData id="data" valor={campos.data}
            aoMudar={(valor) => definir("data", valor)} invalido={Boolean(erros.data)} />
        </Campo>
        <Campo id="hora" rotulo="Horário" erro={erros.hora}>
          <SeletorHora id="hora" valor={campos.hora}
            aoMudar={(valor) => definir("hora", valor)} invalido={Boolean(erros.hora)} />
        </Campo>
      </div>

      {/* Prioridade: 3 botões de rádio com o visual das etiquetas */}
      <fieldset className="campo campo-prioridade">
        <legend className="campo-rotulo">Prioridade</legend>
        <div className="opcoes-prioridade">
          {[
            ["alta", "Alta"],
            ["media", "Média"],
            ["baixa", "Baixa"],
          ].map(([valor, texto]) => (
            <label key={valor} className={`opcao-prioridade ${valor} ${campos.prioridade === valor ? "marcada" : ""}`}>
              <input type="radio" name="prioridade" value={valor}
                checked={campos.prioridade === valor} onChange={aoDigitar} />
              {texto}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="formulario-acoes">
        <button type="button" className="botao-secundario" onClick={fecharModal}>
          Cancelar
        </button>
        <button type="submit" className="botao-primario botao-medio" disabled={enviando}>
          {enviando ? "Salvando..." : tarefa ? "Salvar alterações" : "Criar tarefa"}
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------
// Confirmação de exclusão
// ---------------------------------------------------------
function ConfirmarExclusao({ tarefa }) {
  const { excluirTarefa, fecharModal } = useDados();
  const [erroApi, setErroApi] = useState("");
  const [excluindo, setExcluindo] = useState(false);

  async function aoConfirmar() {
    setExcluindo(true);
    try {
      await excluirTarefa(tarefa.id);
      fecharModal();
    } catch (erro) {
      setErroApi(erro.message);
      setExcluindo(false);
    }
  }

  return (
    <div className="formulario">
      <ErroFormulario mensagem={erroApi} />
      <p className="texto-apoio">
        A tarefa <strong>“{tarefa?.titulo}”</strong> será apagada. Essa ação não pode ser desfeita.
      </p>
      <div className="formulario-acoes">
        <button type="button" className="botao-secundario" onClick={fecharModal} autoFocus>
          Cancelar
        </button>
        <button type="button" className="botao-perigo" onClick={aoConfirmar} disabled={excluindo}>
          {excluindo ? "Excluindo..." : "Excluir"}
        </button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------
// Formulário de nova disciplina
// ---------------------------------------------------------
function FormularioDisciplina() {
  const { disciplinas, criarDisciplina, fecharModal } = useDados();
  const [campos, setCampos] = useState({ nome: "", descricao: "", cor: "verde" });
  const [erros, setErros] = useState({});
  const [erroApi, setErroApi] = useState("");
  const [enviando, setEnviando] = useState(false);

  function aoDigitar(e) {
    setCampos({ ...campos, [e.target.name]: e.target.value });
    // Apaga o erro do campo que a pessoa está corrigindo
    setErros((anteriores) => ({ ...anteriores, [e.target.name]: undefined }));
  }

  async function aoEnviar(e) {
    e.preventDefault();
    setErroApi("");

    const novosErros = validarDisciplina(campos, disciplinas);
    setErros(novosErros);
    if (!semErros(novosErros)) return;

    setEnviando(true);
    try {
      await criarDisciplina({
        nome: campos.nome.trim(),
        descricao: campos.descricao.trim(),
        cor: campos.cor,
      });
      fecharModal();
    } catch (erro) {
      setErroApi(erro.message);
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={aoEnviar} noValidate className="formulario">
      <ErroFormulario mensagem={erroApi} />

      <Campo id="nome-disciplina" rotulo="Nome" erro={erros.nome}>
        <input id="nome-disciplina" name="nome" className="campo-input" autoFocus
          placeholder="Ex.: Filosofia"
          value={campos.nome} onChange={aoDigitar} aria-invalid={Boolean(erros.nome)} />
      </Campo>

      <Campo id="descricao-disciplina" rotulo="Assunto atual (opcional)" erro={erros.descricao}>
        <input id="descricao-disciplina" name="descricao" className="campo-input"
          placeholder="Ex.: Ética e política"
          value={campos.descricao} onChange={aoDigitar} aria-invalid={Boolean(erros.descricao)} />
      </Campo>

      <fieldset className="campo">
        <legend className="campo-rotulo">Cor</legend>
        <div className="opcoes-cor">
          {NOMES_CORES.map((nome) => {
            const cor = corDaDisciplina(nome);
            return (
              <label key={nome} className={`opcao-cor ${campos.cor === nome ? "marcada" : ""}`}
                title={ROTULOS_CORES[nome]} style={{ background: cor.fundo, color: cor.texto }}>
                <input type="radio" name="cor" value={nome}
                  checked={campos.cor === nome} onChange={aoDigitar} />
                <span className="somente-leitor-tela">{ROTULOS_CORES[nome]}</span>
                {campos.nome.trim().charAt(0).toUpperCase() || "A"}
              </label>
            );
          })}
        </div>
      </fieldset>

      {/* Prévia de como o ícone vai ficar */}
      <div className="previa-disciplina">
        <IconeDisciplina disciplina={{ nome: campos.nome.trim() || "Nova disciplina", cor: campos.cor }} tamanho={36} />
        <span>{campos.nome.trim() || "Nova disciplina"}</span>
      </div>

      <div className="formulario-acoes">
        <button type="button" className="botao-secundario" onClick={fecharModal}>
          Cancelar
        </button>
        <button type="submit" className="botao-primario botao-medio" disabled={enviando}>
          {enviando ? "Criando..." : "Criar disciplina"}
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------
// Cronômetro Pomodoro (foco + descanso)
// ---------------------------------------------------------
function CronometroFoco() {
  const {
    fase, rodando, aviso, focoDoCiclo, tempoFormatado, porcentagem, emAndamento,
    iniciar, pausar, reiniciar, pularDescanso,
  } = useFoco();

  const emDescanso = fase === "descanso";

  return (
    <div className={`cronometro ${emDescanso ? "em-descanso" : ""}`}>
      <p className="cronometro-fase">
        {emDescanso ? "Descanso" : `Foco ${focoDoCiclo} de ${FOCOS_ATE_DESCANSO_LONGO}`}
      </p>

      {/* role="timer" avisa leitores de tela que é um cronômetro */}
      <p className="cronometro-tempo" role="timer" aria-live="off">
        {tempoFormatado}
      </p>

      <div className="barra-progresso cronometro-barra">
        <span style={{ width: `${porcentagem}%` }} />
      </div>

      <p className="texto-apoio" role="status">
        {aviso ||
          (emDescanso
            ? "Levante, beba água, descanse os olhos."
            : `${MINUTOS_FOCO} min de foco e ${MINUTOS_DESCANSO} de descanso, um depois do outro, até você pausar. Um som avisa cada troca, mesmo com o site minimizado.`)}
      </p>

      <div className="formulario-acoes cronometro-acoes">
        {emDescanso ? (
          <button type="button" className="botao-secundario" onClick={pularDescanso}>
            Pular descanso
          </button>
        ) : (
          emAndamento && (
            <button type="button" className="botao-secundario" onClick={reiniciar}>
              Reiniciar
            </button>
          )
        )}
        {rodando ? (
          <button type="button" className="botao-primario botao-medio" onClick={pausar}>
            <IconePausa tamanho={12} /> Pausar
          </button>
        ) : (
          <button type="button" className="botao-primario botao-medio" onClick={iniciar}>
            <IconePlay tamanho={12} /> {emAndamento ? "Continuar" : "Começar"}
          </button>
        )}
      </div>
    </div>
  );
}
