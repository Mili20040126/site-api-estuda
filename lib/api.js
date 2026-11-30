// =========================================================
// api.js — ÚNICO arquivo do site que conversa com a API
// ---------------------------------------------------------
// Todas as telas chamam as funções deste arquivo (ex.:
// api.listarTarefas()). Nenhuma tela usa fetch diretamente.
// Vantagem: se a API mudar o endereço de alguma rota, só
// mexemos aqui.
//
// As rotas abaixo seguem o README da API do grupo (pasta site-api).
// A API roda na porta 3001 e a interface na 3000.
// =========================================================

// Endereço base da API. Ele vem do arquivo .env.local (veja o README).
// Se não existir, usa o endereço local padrão.
const URL_DA_API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

// ---------------------------------------------------------
// Função central: faz QUALQUER requisição para a API.
//   caminho: parte final do endereço, ex.: "/tarefas/3"
//   metodo:  verbo HTTP — GET (buscar), POST (criar),
//            PUT (editar) ou DELETE (excluir)
//   corpo:   dados enviados (só em POST e PUT)
// ---------------------------------------------------------
async function requisicao(caminho, metodo = "GET", corpo) {
  // O token é a "credencial" recebida no login (RF003 / RF009).
  // Ele fica guardado no navegador (localStorage) e vai em toda requisição.
  const token = localStorage.getItem("token");

  const cabecalhos = { "Content-Type": "application/json" };
  if (token) {
    cabecalhos.Authorization = `Bearer ${token}`;
  }

  // fetch envia a requisição. "await" espera a resposta chegar.
  let resposta;
  try {
    resposta = await fetch(URL_DA_API + caminho, {
      method: metodo,
      headers: cabecalhos,
      // JSON.stringify transforma o objeto JavaScript em texto JSON
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch {
    // O fetch só "quebra" assim quando nem chega a falar com a API
    // (API desligada, endereço errado ou CORS bloqueado)
    throw new Error(`Não foi possível conectar à API em ${URL_DA_API}. Ela está rodando?`);
  }

  // 401 = não autenticado (token inválido ou vencido).
  // Se o usuário TINHA um token, a sessão expirou: apagamos os dados
  // e mandamos para o login. (No próprio login, sem token, o 401 só
  // significa "e-mail ou senha incorretos" e cai no tratamento abaixo.)
  if (resposta.status === 401 && token) {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "/login";
    throw new Error("Sua sessão expirou. Entre novamente.");
  }

  // resposta.ok é true para códigos 200 a 299 (sucesso).
  // Qualquer outro código (400, 404, 500...) vira um erro com mensagem.
  if (!resposta.ok) {
    const erro = await resposta.json().catch(() => ({}));
    throw new Error(erro.mensagem || erro.message || `Erro ${resposta.status} ao falar com a API`);
  }

  // 204 = sucesso sem conteúdo (comum no DELETE)
  if (resposta.status === 204) return null;

  // Transforma o texto JSON da resposta em objeto JavaScript
  return resposta.json();
}

// ---------------------------------------------------------
// Funções usadas pelas telas, uma para cada operação.
// ---------------------------------------------------------
export const api = {
  // ----- Usuário e autenticação (RF001, RF002, RF003) -----
  cadastrar: (dados) => requisicao("/usuarios", "POST", dados),
  entrar: (email, senha) => requisicao("/auth/login", "POST", { email, senha }),
  buscarUsuarioLogado: () => requisicao("/usuarios/me"),
  atualizarUsuario: (dados) => requisicao("/usuarios/me", "PUT", dados),

  // ----- Tarefas: recurso principal, CRUD completo (RF004 a RF007) -----
  listarTarefas: () => requisicao("/tarefas"),
  criarTarefa: (dados) => requisicao("/tarefas", "POST", dados),
  atualizarTarefa: (id, dados) => requisicao(`/tarefas/${id}`, "PUT", dados),
  excluirTarefa: (id) => requisicao(`/tarefas/${id}`, "DELETE"),

  // ----- Disciplinas: entidade relacionada às tarefas (RF008) -----
  listarDisciplinas: () => requisicao("/disciplinas"),
  criarDisciplina: (dados) => requisicao("/disciplinas", "POST", dados),
};
