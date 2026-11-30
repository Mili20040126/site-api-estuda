# estuda — interface (front-end)

Site para estudantes organizarem tarefas, provas e disciplinas.
Feito em **Next.js** (React) e consome a API REST do grupo.

## Como rodar no seu computador

1. Instale o **Node.js** (versão 20 ou mais nova): https://nodejs.org
2. Abra a pasta do projeto no VS Code e, no terminal (`Ctrl + '`), rode:

```bash
npm install      # baixa as dependências (só na primeira vez)
npm run dev      # inicia o site em modo de desenvolvimento
```

3. Abra http://localhost:3000 no navegador.

## Rodar junto com a API

A interface usa a API do grupo (pasta `site-api`). Para tudo funcionar:

1. Deixe o MySQL ligado.
2. Na pasta da API, rode `npm run dev -- -p 3001` (veja o README da API).
3. Nesta pasta, rode `npm run dev` (porta 3000) e abra http://localhost:3000.

O endereço da API é `http://localhost:3001/api` por padrão. Para usar outro
(ex.: API publicada), crie na raiz um arquivo `.env.local` com:

```
NEXT_PUBLIC_API_URL=https://endereco-da-api/api
```

## Estrutura de pastas

```
app/                       → páginas (cada pasta vira um endereço do site)
  layout.js                → moldura de todas as páginas (fonte, CSS, tema, login)
  (entrada)/login/         → /login         Entrar
  (entrada)/cadastro/      → /cadastro      Criar conta
  (painel)/layout.js       → telas internas: proteção de rota, menu, dados, janelas
  (painel)/page.js         → /              Visão geral
  (painel)/tarefas/        → /tarefas       Minhas tarefas
  (painel)/calendario/     → /calendario    Calendário
  (painel)/disciplinas/    → /disciplinas   Disciplinas
  (painel)/configuracoes/  → /configuracoes Perfil, tema e sair
  (painel)/progresso/      → /progresso     Meu progresso (ainda sem protótipo)
components/
  ProvedorAuth.js          → quem está logado (token)
  ProvedorDados.js         → dados da API, CRUD, busca e janelas abertas
  ProvedorTema.js          → tema claro/escuro
  ProvedorFoco.js          → cronômetro de foco
  ProtecaoDeRota.js        → manda para /login quem não entrou
  Modais.js / Modal.js     → janelas: tarefa, exclusão, disciplina, foco
  MenuAcoes.js             → menu "⋯" (Editar / Excluir)
  Campos.js                → campo de formulário com rótulo e erro
  MenuLateral.js, BarraTopo.js, Pecas.js, Icones.js
lib/
  api.js                   → ÚNICO arquivo que conversa com a API
  validacao.js             → validação dos formulários (front-end)
  datas.js, cores.js       → funções de apoio
styles/                    → CSS (cores e tema escuro em base.css)
```
