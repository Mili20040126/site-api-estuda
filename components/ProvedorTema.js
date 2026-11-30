// =========================================================
// ProvedorTema.js — controla o tema claro / escuro
// ---------------------------------------------------------
// Como funciona:
// 1. O tema escolhido fica no atributo data-tema da tag <html>.
//    O CSS (styles/base.css) troca as cores quando ele é "escuro".
// 2. A escolha é salva no navegador (localStorage), para o site
//    lembrar na próxima visita.
// 3. Se a pessoa nunca escolheu, seguimos o tema do sistema
//    operacional (prefers-color-scheme).
// O script que aplica o tema ANTES da página aparecer está em
// app/layout.js (evita a tela "piscar" em branco).
// =========================================================
"use client";

import { createContext, useContext, useEffect, useState } from "react";

const TemaContext = createContext(null);

export function ProvedorTema({ children }) {
  const [tema, setTema] = useState("claro");

  // Ao abrir o site, lê o tema que o script do layout já aplicou
  useEffect(() => {
    setTema(document.documentElement.dataset.tema || "claro");
  }, []);

  function mudarTema(novoTema) {
    setTema(novoTema);
    document.documentElement.dataset.tema = novoTema;
    localStorage.setItem("tema", novoTema);
  }

  function alternarTema() {
    mudarTema(tema === "escuro" ? "claro" : "escuro");
  }

  return (
    <TemaContext.Provider value={{ tema, mudarTema, alternarTema }}>
      {children}
    </TemaContext.Provider>
  );
}

export function useTema() {
  return useContext(TemaContext);
}
