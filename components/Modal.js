// =========================================================
// Modal.js — janela que abre por cima da página
// ---------------------------------------------------------
// Usa a tag <dialog> do próprio HTML. Com showModal(), o
// navegador já cuida de várias coisas para nós:
//  - escurece o fundo;
//  - fecha com a tecla Esc;
//  - mantém o foco do teclado dentro da janela (acessibilidade).
// =========================================================
"use client";

import { useEffect, useRef } from "react";

export default function Modal({ aberto, aoFechar, titulo, subtitulo, children, largura = 520 }) {
  // useRef guarda uma referência ao elemento <dialog> de verdade
  const ref = useRef(null);

  // Guarda se a janela DEVE estar aberta. O evento "close" do <dialog>
  // acontece tanto no Esc quanto quando nós mesmos fechamos (ex.: ao
  // trocar da janela de tarefa para a de disciplina). Só avisamos
  // "aoFechar" no primeiro caso, senão a nova janela fecharia junto.
  const deveEstarAberto = useRef(aberto);
  deveEstarAberto.current = aberto;

  // Abre ou fecha o <dialog> quando "aberto" muda
  useEffect(() => {
    const dialogo = ref.current;
    if (!dialogo) return;
    if (aberto && !dialogo.open) dialogo.showModal();
    if (!aberto && dialogo.open) dialogo.close();
  }, [aberto]);

  // Clique no fundo escuro (fora da caixa) fecha a janela
  function aoClicar(e) {
    if (e.target === ref.current) aoFechar();
  }

  return (
    <dialog
      ref={ref}
      className="modal"
      style={{ width: largura }}
      onClose={() => deveEstarAberto.current && aoFechar()} /* disparado pelo Esc */
      onClick={aoClicar}
      aria-labelledby="modal-titulo"
    >
      <div className="modal-caixa">
        <div className="modal-cabecalho">
          <div>
            <h2 id="modal-titulo">{titulo}</h2>
            {subtitulo && <p>{subtitulo}</p>}
          </div>
          <button type="button" className="modal-fechar" onClick={aoFechar} aria-label="Fechar">
            ×
          </button>
        </div>
        {/* Só desenha o conteúdo quando aberto: assim o formulário começa limpo */}
        {aberto && children}
      </div>
    </dialog>
  );
}
