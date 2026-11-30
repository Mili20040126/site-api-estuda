// =========================================================
// ProvedorAuth.js — guarda quem está logado (RF003)
// ---------------------------------------------------------
// - No login, a API devolve um TOKEN e os dados do usuário.
//   Guardamos os dois no localStorage do navegador.
// - O lib/api.js lê esse token e envia em toda requisição.
// - "sair" apaga o token: o usuário volta a ser visitante.
// Qualquer componente pode usar: const { usuario, sair } = useAuth();
// =========================================================
"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const AuthContext = createContext(null);

export function ProvedorAuth({ children }) {
  const [usuario, setUsuario] = useState(null);
  // "pronto" = já conferimos o localStorage. Antes disso não sabemos
  // se a pessoa está logada, então as telas protegidas esperam.
  const [pronto, setPronto] = useState(false);

  // Ao abrir o site, recupera a sessão salva (se existir)
  useEffect(() => {
    const token = localStorage.getItem("token");
    const salvo = localStorage.getItem("usuario");
    if (token && salvo) {
      // JSON.parse transforma o texto salvo de volta em objeto
      setUsuario(JSON.parse(salvo));
    }
    setPronto(true);
  }, []);

  // Guarda o usuário no estado e no navegador
  function guardarUsuario(dados) {
    setUsuario(dados);
    localStorage.setItem("usuario", JSON.stringify(dados));
  }

  // POST /auth/login → recebe { token, usuario }
  async function entrar(email, senha) {
    const resposta = await api.entrar(email.trim(), senha);
    localStorage.setItem("token", resposta.token);
    guardarUsuario(resposta.usuario);
  }

  // POST /usuarios → cria a conta e já entra com ela
  async function cadastrar({ nome, email, senha }) {
    await api.cadastrar({ nome: nome.trim(), email: email.trim(), senha });
    await entrar(email, senha);
  }

  // PUT /usuarios/me → altera nome, e-mail e (se informada) a senha
  async function atualizarPerfil(dados) {
    const atualizado = await api.atualizarUsuario(dados);
    guardarUsuario(atualizado);
  }

  function sair() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, pronto, entrar, cadastrar, atualizarPerfil, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
