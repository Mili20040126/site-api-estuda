// =========================================================
// app/(entrada)/layout.js — layout das telas de login e cadastro
// ---------------------------------------------------------
// Sem menu lateral: só o card centralizado na tela.
// =========================================================
export default function EntradaLayout({ children }) {
  return (
    <main className="entrada">
      <div className="entrada-card">
        <p className="logo entrada-logo">
          estuda <span className="logo-ponto" />
        </p>
        {children}
      </div>
    </main>
  );
}
