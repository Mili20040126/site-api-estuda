// =========================================================
// BarraTopo.js — caminho da página, busca, tema, notificações e saudação
// ---------------------------------------------------------
// Recebe "props" (propriedades), que são como parâmetros:
//   <BarraTopo pagina="Calendário" textoBusca="Buscar tarefas..." />
// =========================================================
"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDados } from "./ProvedorDados";
import { useAuth } from "./ProvedorAuth";
import { useTema } from "./ProvedorTema";
import { IconeBusca, IconeSino, IconeSol, IconeLua, IconeSair } from "./Icones";

export default function BarraTopo({ pagina, textoBusca = "Buscar tarefas..." }) {
  const { busca, setBusca } = useDados();
  const { usuario, sair } = useAuth();
  const router = useRouter();
  const { tema, alternarTema } = useTema();
  const caminho = usePathname();

  // Ao trocar de página, limpa a busca
  useEffect(() => {
    setBusca("");
  }, [caminho, setBusca]);

  // Sai da conta e volta para o login
  function aoSair() {
    sair();
    router.replace("/login");
  }

  // Só o primeiro nome: "Maria Silva" → "Maria"
  const primeiroNome = usuario?.nome?.split(" ")[0] || "estudante";

  return (
    <header className="barra-topo">
      {/* Breadcrumb: mostra onde o usuário está */}
      <nav className="caminho" aria-label="Você está em">
        <span>Meu espaço</span>
        <span aria-hidden="true">/</span>
        <strong>{pagina}</strong>
      </nav>

      <label className="busca">
        <IconeBusca tamanho={17} />
        <span className="somente-leitor-tela">Buscar</span>
        <input
          type="search"
          placeholder={textoBusca}
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
      </label>

      <button
        type="button"
        className="botao-icone"
        onClick={alternarTema}
        aria-label={tema === "escuro" ? "Usar tema claro" : "Usar tema escuro"}
        title={tema === "escuro" ? "Tema claro" : "Tema escuro"}
      >
        {tema === "escuro" ? <IconeSol tamanho={18} /> : <IconeLua tamanho={18} />}
      </button>

      {/* Notificações: ainda sem tela no protótipo */}
      <button type="button" className="botao-icone">
        <IconeSino tamanho={18} />
        <span className="somente-leitor-tela">Notificações</span>
      </button>

      {/* Clicar no nome abre o perfil (Configurações) */}
      <Link href="/configuracoes" className="saudacao" title="Ver meu perfil">
        Olá, {primeiroNome}
      </Link>

      <button type="button" className="botao-sair" onClick={aoSair} title="Sair da conta">
        <IconeSair tamanho={16} />
        Sair
      </button>
    </header>
  );
}
