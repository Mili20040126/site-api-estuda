// =========================================================
// validacao.js — validação dos formulários no front-end (RF010)
// ---------------------------------------------------------
// Cada função recebe os campos do formulário e devolve um
// objeto de erros. Exemplo: { email: "Informe um e-mail válido." }
// Objeto vazio {} = tudo certo, pode enviar para a API.
//
// A API também valida (back-end). Validar aqui antes evita uma
// requisição desnecessária e mostra o erro na hora, ao lado do campo.
// =========================================================

// Expressão regular simples para e-mail: algo@algo.algo
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const SENHA_MINIMO = 6;

// Diz se o objeto de erros está vazio
export function semErros(erros) {
  return Object.values(erros).every((mensagem) => !mensagem);
}

// ----- Login -----
export function validarLogin({ email, senha }) {
  const erros = {};
  if (!email.trim()) erros.email = "Informe seu e-mail.";
  else if (!FORMATO_EMAIL.test(email.trim())) erros.email = "Informe um e-mail válido.";
  if (!senha) erros.senha = "Informe sua senha.";
  return erros;
}

// ----- Cadastro e edição de perfil -----
// senhaObrigatoria = true no cadastro; no perfil a senha só muda se for preenchida
export function validarUsuario({ nome, email, senha, confirmarSenha }, senhaObrigatoria = true) {
  const erros = {};

  if (!nome.trim()) erros.nome = "Informe seu nome.";
  else if (nome.trim().length < 2) erros.nome = "O nome precisa ter pelo menos 2 letras.";
  else if (nome.trim().length > 60) erros.nome = "O nome pode ter no máximo 60 caracteres.";

  if (!email.trim()) erros.email = "Informe seu e-mail.";
  else if (!FORMATO_EMAIL.test(email.trim())) erros.email = "Informe um e-mail válido.";

  if (senhaObrigatoria || senha) {
    if (!senha) erros.senha = "Crie uma senha.";
    else if (senha.length < SENHA_MINIMO)
      erros.senha = `A senha precisa ter pelo menos ${SENHA_MINIMO} caracteres.`;
    if (senha !== confirmarSenha) erros.confirmarSenha = "As senhas não são iguais.";
  }

  return erros;
}

// ----- Tarefa -----
export function validarTarefa({ titulo, descricao, disciplinaId, data, hora, prioridade }) {
  const erros = {};

  if (!titulo.trim()) erros.titulo = "Dê um título para a tarefa.";
  else if (titulo.trim().length < 3) erros.titulo = "O título precisa ter pelo menos 3 caracteres.";
  else if (titulo.trim().length > 100) erros.titulo = "O título pode ter no máximo 100 caracteres.";

  if (descricao.length > 200) erros.descricao = "A descrição pode ter no máximo 200 caracteres.";
  if (!disciplinaId) erros.disciplinaId = "Escolha uma disciplina.";
  if (!data) erros.data = "Informe a data.";
  if (!hora) erros.hora = "Informe o horário.";
  if (!["alta", "media", "baixa"].includes(prioridade)) erros.prioridade = "Escolha a prioridade.";

  return erros;
}

// ----- Disciplina -----
// "existentes" = lista atual, para não deixar criar duas com o mesmo nome
export function validarDisciplina({ nome, descricao }, existentes = []) {
  const erros = {};
  const nomeLimpo = nome.trim();

  if (!nomeLimpo) erros.nome = "Informe o nome da disciplina.";
  else if (nomeLimpo.length > 40) erros.nome = "O nome pode ter no máximo 40 caracteres.";
  else if (existentes.some((d) => d.nome.toLowerCase() === nomeLimpo.toLowerCase()))
    erros.nome = "Já existe uma disciplina com esse nome.";

  if (descricao.length > 60) erros.descricao = "A descrição pode ter no máximo 60 caracteres.";

  return erros;
}
