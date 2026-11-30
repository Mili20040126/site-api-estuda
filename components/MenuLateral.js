// =========================================================
// MenuLateral.js — menu da esquerda, igual em todas as telas
// =========================================================
"use client";

import Link from "next/link"; // <Link> troca de página sem recarregar o site inteiro
import { usePathname } from "next/navigation"; // diz em qual endereço estamos
import { useDados } from "./ProvedorDados";
import { useFoco } from "./ProvedorFoco";
import {
  IconeGrade, IconePrancheta, IconeCalendario, IconeLivro, IconeGrafico,
  IconeRelogio, IconeSetaDiagonal, IconeEngrenagem, IconeAjuda,
} from "./Icones";

// Lista de itens do menu. Para adicionar uma página, basta incluir aqui.
const ITENS_MENU = [
  { href: "/",            texto: "Visão geral",    Icone: IconeGrade },
  { href: "/tarefas",     texto: "Minhas tarefas", Icone: IconePrancheta, mostrarContador: true },
  { href: "/calendario",  texto: "Calendário",     Icone: IconeCalendario },
  { href: "/disciplinas", texto: "Disciplinas",    Icone: IconeLivro },
  { href: "/progresso",   texto: "Meu progresso",  Icone: IconeGrafico },
];

export default function MenuLateral() {
  const caminhoAtual = usePathname(); // ex.: "/tarefas"
  const { tarefas, abrirFoco } = useDados();
  const { emAndamento, rodando, tempoFormatado, fase } = useFoco();

  return (
    <aside className="menu-lateral">
      <Link href="/" className="logo">
        estuda <span className="logo-ponto" />
      </Link>

      <nav aria-label="Menu principal">
        <p className="menu-titulo">Seu espaço</p>
        <ul className="menu-lista">
          {/* .map() repete o <li> para cada item da lista */}
          {ITENS_MENU.map(({ href, texto, Icone, mostrarContador }) => (
            <li key={href}>
              <Link
                href={href}
                // Se o endereço atual é o do item, ele recebe a classe "ativo"
                className={`menu-item ${caminhoAtual === href ? "ativo" : ""}`}
                aria-current={caminhoAtual === href ? "page" : undefined}
              >
                <Icone />
                {texto}
                {mostrarContador && tarefas.length > 0 && (
                  <span className="menu-contador">{tarefas.length}</span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="menu-rodape">
        <div className="card-foco">
          <IconeRelogio tamanho={22} />
          <strong>Um passo de cada vez.</strong>
          <p>25 minutos de foco já fazem a diferença.</p>
          {/* Abre o cronômetro. Se já começou, mostra o tempo que falta. */}
          <button type="button" className="card-foco-link" onClick={abrirFoco}>
            {emAndamento ? (
              <>
                {!rodando ? "Pausado" : fase === "descanso" ? "Descansando" : "Focando"} · {tempoFormatado}
              </>
            ) : (
              <>
                Começar a focar <IconeSetaDiagonal tamanho={14} />
              </>
            )}
          </button>
        </div>

        <div className="menu-secundario">
          <Link
            href="/configuracoes"
            className={caminhoAtual === "/configuracoes" ? "ativo" : ""}
            aria-current={caminhoAtual === "/configuracoes" ? "page" : undefined}
          >
            <IconeEngrenagem tamanho={17} /> Configurações
          </Link>
          {/* Ajuda: ainda sem tela no protótipo */}
          <a href="#"><IconeAjuda tamanho={17} /> Ajuda e suporte</a>
        </div>
      </div>
    </aside>
  );
}
