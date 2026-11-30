// =========================================================
// app/layout.js — "moldura" de TODAS as páginas do site
// ---------------------------------------------------------
// No Next.js (App Router), cada pasta dentro de /app vira um
// endereço do site, e o arquivo page.js dela é a página.
// O layout.js envolve as páginas: o que está aqui aparece em
// todas elas (fonte, CSS, <html> e <body>).
// =========================================================
import { Inter } from "next/font/google";
import { ProvedorTema } from "@/components/ProvedorTema";
import { ProvedorAuth } from "@/components/ProvedorAuth";

// Importando os CSS aqui, eles valem para o site inteiro
import "@/styles/base.css";
import "@/styles/layout.css";
import "@/styles/componentes.css";
import "@/styles/paginas.css";
import "@/styles/formularios.css";

// Carrega a fonte Inter do Google Fonts. O Next.js baixa a fonte
// e serve junto com o site (não depende do Google na hora de abrir).
const inter = Inter({
  subsets: ["latin"],
  variable: "--fonte-inter", // nome da variável usada no base.css
});

// Título que aparece na aba do navegador
export const metadata = {
  title: "estuda — organize seus estudos",
  description: "Organize tarefas, provas e metas de estudo.",
};

// Pequeno script que roda ANTES da página aparecer: aplica o tema
// salvo (ou o do sistema operacional). Sem ele, quem usa o tema
// escuro veria a tela piscar em branco ao abrir o site.
const scriptTema = `
  try {
    var salvo = localStorage.getItem("tema");
    var escuroNoSistema = window.matchMedia("(prefers-color-scheme: dark)").matches;
    document.documentElement.dataset.tema = salvo || (escuroNoSistema ? "escuro" : "claro");
  } catch (e) {}
`;

export default function RootLayout({ children }) {
  return (
    // suppressHydrationWarning: o script acima muda o <html> antes do React,
    // e isso é proposital (sem esse aviso o React reclamaria da diferença)
    <html lang="pt-BR" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: scriptTema }} />
      </head>
      <body>
        <ProvedorTema>
          <ProvedorAuth>{children}</ProvedorAuth>
        </ProvedorTema>
      </body>
    </html>
  );
}
