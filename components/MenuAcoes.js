// =========================================================
// MenuAcoes.js — o botão "⋯" de cada tarefa, com Editar e Excluir
// =========================================================
"use client";

import { useEffect, useRef, useState } from "react";
import { useDados } from "./ProvedorDados";
import { IconeTresPontos, IconeLapis, IconeLixeira } from "./Icones";

export default function MenuAcoes({ tarefa }) {
  const { abrirEdicao, abrirExclusao } = useDados();
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);

  // Fecha o menu ao clicar fora dele ou apertar Esc
  useEffect(() => {
    if (!aberto) return;
    function aoClicarFora(e) {
      if (ref.current && !ref.current.contains(e.target)) setAberto(false);
    }
    function aoApertarTecla(e) {
      if (e.key === "Escape") setAberto(false);
    }
    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoApertarTecla);
    // Quando o menu fecha, removemos os "ouvintes" para não acumularem
    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoApertarTecla);
    };
  }, [aberto]);

  return (
    <div className="menu-acoes" ref={ref}>
      <button
        type="button"
        className="botao-acoes"
        aria-label={`Ações de ${tarefa.titulo}`}
        aria-haspopup="menu"
        aria-expanded={aberto}
        onClick={() => setAberto(!aberto)}
      >
        <IconeTresPontos tamanho={18} />
      </button>

      {aberto && (
        <div className="menu-acoes-lista" role="menu">
          <button type="button" role="menuitem"
            onClick={() => { setAberto(false); abrirEdicao(tarefa); }}>
            <IconeLapis tamanho={15} /> Editar
          </button>
          <button type="button" role="menuitem" className="perigo"
            onClick={() => { setAberto(false); abrirExclusao(tarefa); }}>
            <IconeLixeira tamanho={15} /> Excluir
          </button>
        </div>
      )}
    </div>
  );
}
