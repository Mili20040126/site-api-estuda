// =========================================================
// app/(painel)/layout.js — layout das telas internas do site
// ---------------------------------------------------------
// Pastas com nome entre parênteses, como "(painel)", são
// "grupos de rotas": servem só para organizar e NÃO aparecem
// no endereço. Ex.: app/(painel)/tarefas/page.js = /tarefas
//
// Todas as páginas dentro de (painel):
//  - só abrem para quem fez login (ProtecaoDeRota);
//  - recebem os dados da API (ProvedorDados);
//  - têm o cronômetro de foco (ProvedorFoco);
//  - mostram o menu lateral e as janelas (Modais).
// As telas de login e cadastro ficam no grupo (entrada), sem menu.
// =========================================================
import MenuLateral from "@/components/MenuLateral";
import ProtecaoDeRota from "@/components/ProtecaoDeRota";
import { ProvedorDados } from "@/components/ProvedorDados";
import { ProvedorFoco } from "@/components/ProvedorFoco";
import Modais from "@/components/Modais";

export default function PainelLayout({ children }) {
  return (
    <ProtecaoDeRota>
      <ProvedorDados>
        <ProvedorFoco>
          <div className="app">
            <MenuLateral />
            <main className="conteudo">{children}</main>
          </div>
          <Modais />
        </ProvedorFoco>
      </ProvedorDados>
    </ProtecaoDeRota>
  );
}
