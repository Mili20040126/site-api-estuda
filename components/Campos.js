// =========================================================
// Campos.js — peças de formulário com rótulo e mensagem de erro
// ---------------------------------------------------------
// Uso:
//   <Campo id="email" rotulo="E-mail" erro={erros.email}>
//     <input id="email" ... />
//   </Campo>
// O <label htmlFor> liga o rótulo ao campo (clicar no rótulo
// foca o campo, e leitores de tela leem o rótulo).
// =========================================================

export function Campo({ id, rotulo, erro, dica, children }) {
  return (
    <div className={`campo ${erro ? "com-erro" : ""}`}>
      <label htmlFor={id} className="campo-rotulo">
        {rotulo}
      </label>
      {children}
      {/* role="alert" faz o leitor de tela anunciar o erro assim que aparece */}
      {erro ? (
        <p className="campo-erro" role="alert" id={`${id}-erro`}>
          {erro}
        </p>
      ) : (
        dica && <p className="campo-dica">{dica}</p>
      )}
    </div>
  );
}

// Caixa de erro geral (ex.: a mensagem que veio da API)
export function ErroFormulario({ mensagem }) {
  if (!mensagem) return null;
  return (
    <p className="erro-formulario" role="alert">
      {mensagem}
    </p>
  );
}
