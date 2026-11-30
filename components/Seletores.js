// =========================================================
// Seletores.js — lista de opções, data e horário PRÓPRIOS
// ---------------------------------------------------------
// Por que não usar <select>, <input type="date"> e
// <input type="time"> do HTML?
// A janelinha que eles abrem é desenhada pelo sistema
// operacional (Windows, Mac...). O CSS não consegue mudar
// as cores dela: no Windows ela abre branca ou cinza, com
// destaque azul, e ignora o tema escuro do site.
//
// Então criamos os nossos, com as cores do site. Eles também
// funcionam pelo teclado (acessibilidade):
//   ↑ ↓ ← →  movem    Enter/Espaço  escolhem    Esc  fecha
// =========================================================
"use client";

import { useEffect, useRef, useState } from "react";
import { IconeSetaBaixo, IconeSetaEsquerda, IconeSetaDireita, IconeCheck, IconeCalendario, IconeRelogio } from "./Icones";
import { NOMES_MESES, gerarDiasDoCalendario, mesmoDia, paraCampoData } from "@/lib/datas";

// ---------------------------------------------------------
// Hook "usePopover": controla a caixinha que abre embaixo do campo.
// - Fecha ao clicar fora.
// - Se não houver espaço embaixo, abre para cima.
// (Hook = função que começa com "use" e usa recursos do React.)
// ---------------------------------------------------------
function usePopover(alturaEstimada) {
  const [aberto, setAberto] = useState(false);
  const [paraCima, setParaCima] = useState(false);
  const ref = useRef(null); // a <div> que envolve o campo e a caixinha

  function abrir() {
    // getBoundingClientRect diz onde o campo está na tela
    const posicao = ref.current.getBoundingClientRect();
    const espacoEmbaixo = window.innerHeight - posicao.bottom;
    setParaCima(espacoEmbaixo < alturaEstimada && posicao.top > espacoEmbaixo);
    setAberto(true);
  }

  const fechar = () => setAberto(false);

  // Clique fora da caixinha fecha
  useEffect(() => {
    if (!aberto) return;
    function aoClicarFora(e) {
      if (ref.current && !ref.current.contains(e.target)) setAberto(false);
    }
    document.addEventListener("mousedown", aoClicarFora);
    return () => document.removeEventListener("mousedown", aoClicarFora);
  }, [aberto]);

  return { aberto, paraCima, abrir, fechar, ref };
}

// Esc fecha só a caixinha, sem fechar a janela (modal) que está por trás
function pararEsc(e) {
  e.preventDefault();
  e.stopPropagation();
}

// =========================================================
// 1) SELETOR — substitui o <select>
// ---------------------------------------------------------
// opcoes = [{ valor: "1", rotulo: "Biologia" }, ...]
// variante = "campo" (formulários) ou "filtro" (barras de filtro)
// =========================================================
export function Seletor({
  id, valor, opcoes, aoMudar, textoVazio = "Escolha...", variante = "campo", invalido, rotulo,
}) {
  const pop = usePopover(Math.min(opcoes.length * 36 + 16, 280));
  const botaoRef = useRef(null);
  const listaRef = useRef(null);
  const [ativo, setAtivo] = useState(0); // opção destacada pelo teclado

  const indiceEscolhido = opcoes.findIndex((o) => String(o.valor) === String(valor));
  const escolhida = opcoes[indiceEscolhido];

  function abrirLista() {
    setAtivo(Math.max(0, indiceEscolhido));
    pop.abrir();
  }

  function escolher(opcao) {
    aoMudar(opcao.valor);
    pop.fechar();
    botaoRef.current.focus(); // devolve o foco ao campo
  }

  function aoTeclar(e) {
    // Fechado: setas, Enter ou Espaço abrem a lista
    if (!pop.aberto) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        abrirLista();
      }
      return;
    }
    // Aberto: navegar e escolher
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((i) => Math.min(i + 1, opcoes.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((i) => Math.max(i - 1, 0));
    } else if (e.key === "Home") {
      e.preventDefault();
      setAtivo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setAtivo(opcoes.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (opcoes[ativo]) escolher(opcoes[ativo]);
    } else if (e.key === "Escape") {
      pararEsc(e);
      pop.fechar();
    } else if (e.key === "Tab") {
      pop.fechar();
    }
  }

  // Mantém a opção destacada visível quando a lista tem rolagem
  useEffect(() => {
    if (!pop.aberto || !listaRef.current) return;
    listaRef.current.querySelector(`[data-indice="${ativo}"]`)?.scrollIntoView({ block: "nearest" });
  }, [ativo, pop.aberto]);

  return (
    <div className="seletor-proprio" ref={pop.ref}>
      <button
        type="button"
        id={id}
        ref={botaoRef}
        role="combobox"
        className={`seletor-botao ${variante === "filtro" ? "seletor-filtro" : "campo-input"}`}
        aria-haspopup="listbox"
        aria-expanded={pop.aberto}
        aria-controls={`${id}-lista`}
        aria-activedescendant={pop.aberto ? `${id}-opcao-${ativo}` : undefined}
        aria-invalid={invalido || undefined}
        aria-label={rotulo}
        onClick={() => (pop.aberto ? pop.fechar() : abrirLista())}
        onKeyDown={aoTeclar}
      >
        <span className={escolhida ? "" : "seletor-vazio"}>{escolhida ? escolhida.rotulo : textoVazio}</span>
        <IconeSetaBaixo tamanho={14} />
      </button>

      {pop.aberto && (
        <ul
          id={`${id}-lista`}
          ref={listaRef}
          role="listbox"
          className={`seletor-caixa seletor-lista ${pop.paraCima ? "para-cima" : ""}`}
        >
          {opcoes.map((opcao, i) => {
            const marcada = i === indiceEscolhido;
            return (
              <li
                key={opcao.valor}
                id={`${id}-opcao-${i}`}
                data-indice={i}
                role="option"
                aria-selected={marcada}
                className={`seletor-opcao ${i === ativo ? "ativa" : ""} ${marcada ? "marcada" : ""}`}
                // onMouseDown + preventDefault: o clique não tira o foco do campo
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => escolher(opcao)}
              >
                {opcao.rotulo}
                {marcada && <IconeCheck tamanho={14} />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// =========================================================
// 2) SELETOR DE DATA — substitui o <input type="date">
// ---------------------------------------------------------
// valor no formato "AAAA-MM-DD" (o mesmo do input de data)
// =========================================================
const LETRAS_SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

// "2026-11-23" → Date (no fuso do computador)
function textoParaData(texto) {
  if (!texto) return null;
  const [ano, mes, dia] = texto.split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

export function SeletorData({ id, valor, aoMudar, invalido }) {
  const pop = usePopover(340);
  const botaoRef = useRef(null);
  const gradeRef = useRef(null);
  const escolhida = textoParaData(valor);

  // Dia com o foco do teclado dentro do calendário
  const [foco, setFoco] = useState(escolhida || new Date());
  const mes = foco.getMonth();
  const ano = foco.getFullYear();
  const hoje = new Date();

  function abrirCalendario() {
    setFoco(escolhida || new Date());
    pop.abrir();
  }

  function escolher(data) {
    aoMudar(paraCampoData(data));
    pop.fechar();
    botaoRef.current.focus();
  }

  // Ao abrir (ou mover com o teclado), coloca o foco no dia certo
  useEffect(() => {
    if (!pop.aberto || !gradeRef.current) return;
    gradeRef.current.querySelector(`[data-dia="${paraCampoData(foco)}"]`)?.focus();
  }, [pop.aberto, foco]);

  function moverDias(quantidade) {
    const nova = new Date(foco);
    nova.setDate(nova.getDate() + quantidade);
    setFoco(nova);
  }

  function moverMeses(quantidade) {
    setFoco(new Date(ano, mes + quantidade, Math.min(foco.getDate(), 28)));
  }

  function aoTeclarNaGrade(e) {
    const acoes = {
      ArrowLeft: () => moverDias(-1),
      ArrowRight: () => moverDias(1),
      ArrowUp: () => moverDias(-7),
      ArrowDown: () => moverDias(7),
      PageUp: () => moverMeses(-1),
      PageDown: () => moverMeses(1),
    };
    if (acoes[e.key]) {
      e.preventDefault();
      acoes[e.key]();
    } else if (e.key === "Escape") {
      pararEsc(e);
      pop.fechar();
      botaoRef.current.focus();
    }
  }

  // 6 semanas; tira a última se ela for toda do mês seguinte
  const dias = gerarDiasDoCalendario(ano, mes);
  const diasVisiveis = dias.slice(35).every((d) => !d.doMesAtual) ? dias.slice(0, 35) : dias;

  const textoBotao = escolhida ? escolhida.toLocaleDateString("pt-BR") : "Escolha a data";

  return (
    <div className="seletor-proprio" ref={pop.ref}>
      <button
        type="button"
        id={id}
        ref={botaoRef}
        className="seletor-botao campo-input"
        aria-haspopup="dialog"
        aria-expanded={pop.aberto}
        aria-invalid={invalido || undefined}
        onClick={() => (pop.aberto ? pop.fechar() : abrirCalendario())}
      >
        <span className={escolhida ? "" : "seletor-vazio"}>{textoBotao}</span>
        <IconeCalendario tamanho={16} />
      </button>

      {pop.aberto && (
        <div
          className={`seletor-caixa calendario-popover ${pop.paraCima ? "para-cima" : ""}`}
          role="dialog"
          aria-label="Escolher data"
        >
          <div className="calendario-popover-topo">
            <button type="button" className="botao-seta" onClick={() => moverMeses(-1)} aria-label="Mês anterior">
              <IconeSetaEsquerda tamanho={14} />
            </button>
            <strong aria-live="polite">
              {NOMES_MESES[mes]} de {ano}
            </strong>
            <button type="button" className="botao-seta" onClick={() => moverMeses(1)} aria-label="Próximo mês">
              <IconeSetaDireita tamanho={14} />
            </button>
          </div>

          <div className="calendario-popover-grade" ref={gradeRef} onKeyDown={aoTeclarNaGrade}>
            {LETRAS_SEMANA.map((letra, i) => (
              <span key={i} className="calendario-popover-semana" aria-hidden="true">
                {letra}
              </span>
            ))}
            {diasVisiveis.map(({ data, doMesAtual }) => {
              const iso = paraCampoData(data);
              const marcada = escolhida && mesmoDia(data, escolhida);
              const classes = ["calendario-popover-dia"];
              if (!doMesAtual) classes.push("fora");
              if (mesmoDia(data, hoje)) classes.push("hoje");
              if (marcada) classes.push("marcada");
              return (
                <button
                  type="button"
                  key={iso}
                  data-dia={iso}
                  className={classes.join(" ")}
                  // Só o dia com foco entra no Tab; os outros, pelas setas
                  tabIndex={mesmoDia(data, foco) ? 0 : -1}
                  aria-pressed={Boolean(marcada)}
                  aria-label={data.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}
                  onClick={() => escolher(data)}
                >
                  {data.getDate()}
                </button>
              );
            })}
          </div>

          <div className="calendario-popover-rodape">
            <button type="button" className="botao-texto-link" onClick={() => escolher(new Date())}>
              Hoje
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// =========================================================
// 3) SELETOR DE HORÁRIO — substitui o <input type="time">
// ---------------------------------------------------------
// valor no formato "HH:MM". Duas colunas: horas e minutos.
// Clicar na hora mantém os minutos; clicar nos minutos fecha.
// =========================================================
const HORAS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTOS = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, "0")); // de 5 em 5

export function SeletorHora({ id, valor, aoMudar, invalido }) {
  const pop = usePopover(260);
  const botaoRef = useRef(null);
  const caixaRef = useRef(null);
  const [hora, minuto] = valor ? valor.split(":") : ["", ""];

  // Se o horário salvo não for múltiplo de 5 (ex.: 14:07), ele também aparece na lista
  const minutos = minuto && !MINUTOS.includes(minuto) ? [...MINUTOS, minuto].sort() : MINUTOS;

  // Ao abrir, rola as colunas até o horário escolhido e foca a hora
  useEffect(() => {
    if (!pop.aberto || !caixaRef.current) return;
    caixaRef.current.querySelectorAll(".hora-opcao.marcada").forEach((el) => el.scrollIntoView({ block: "center" }));
    (caixaRef.current.querySelector(".coluna-horas .marcada") || caixaRef.current.querySelector(".hora-opcao"))?.focus();
  }, [pop.aberto]);

  function escolherHora(h) {
    aoMudar(`${h}:${minuto || "00"}`);
  }

  function escolherMinuto(m) {
    aoMudar(`${hora || "00"}:${m}`);
    pop.fechar();
    botaoRef.current.focus();
  }

  // Setas ↑ ↓ andam dentro da coluna; Esc fecha
  function aoTeclar(e) {
    if (e.key === "Escape") {
      pararEsc(e);
      pop.fechar();
      botaoRef.current.focus();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const irmao = e.key === "ArrowDown" ? e.target.nextElementSibling : e.target.previousElementSibling;
      irmao?.focus();
    }
  }

  return (
    <div className="seletor-proprio" ref={pop.ref}>
      <button
        type="button"
        id={id}
        ref={botaoRef}
        className="seletor-botao campo-input"
        aria-haspopup="dialog"
        aria-expanded={pop.aberto}
        aria-invalid={invalido || undefined}
        onClick={() => (pop.aberto ? pop.fechar() : pop.abrir())}
      >
        <span className={valor ? "" : "seletor-vazio"}>{valor || "Escolha o horário"}</span>
        <IconeRelogio tamanho={16} />
      </button>

      {pop.aberto && (
        <div
          ref={caixaRef}
          className={`seletor-caixa hora-popover ${pop.paraCima ? "para-cima" : ""}`}
          role="dialog"
          aria-label="Escolher horário"
          onKeyDown={aoTeclar}
        >
          <div className="hora-coluna coluna-horas" role="group" aria-label="Horas">
            {HORAS.map((h) => (
              <button type="button" key={h} className={`hora-opcao ${h === hora ? "marcada" : ""}`}
                aria-pressed={h === hora} onClick={() => escolherHora(h)}>
                {h}
              </button>
            ))}
          </div>
          <div className="hora-coluna" role="group" aria-label="Minutos">
            {minutos.map((m) => (
              <button type="button" key={m} className={`hora-opcao ${m === minuto ? "marcada" : ""}`}
                aria-pressed={m === minuto} onClick={() => escolherMinuto(m)}>
                {m}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
