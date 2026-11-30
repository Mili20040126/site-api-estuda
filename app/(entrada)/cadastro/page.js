// =========================================================
// /cadastro — Criar conta (RF001)
// =========================================================
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/ProvedorAuth";
import { Campo, ErroFormulario } from "@/components/Campos";
import { validarUsuario, semErros, SENHA_MINIMO } from "@/lib/validacao";

export default function PaginaCadastro() {
  const { cadastrar } = useAuth();
  const router = useRouter();

  const [campos, setCampos] = useState({ nome: "", email: "", senha: "", confirmarSenha: "" });
  const [erros, setErros] = useState({});
  const [erroApi, setErroApi] = useState("");
  const [enviando, setEnviando] = useState(false);

  function aoDigitar(e) {
    setCampos({ ...campos, [e.target.name]: e.target.value });
    // Apaga o erro do campo que a pessoa está corrigindo
    setErros((anteriores) => ({ ...anteriores, [e.target.name]: undefined }));
  }

  async function aoEnviar(e) {
    e.preventDefault();
    setErroApi("");

    const novosErros = validarUsuario(campos, true);
    setErros(novosErros);
    if (!semErros(novosErros)) return;

    setEnviando(true);
    try {
      await cadastrar(campos); // cria a conta e já entra
      router.replace("/");
    } catch (erro) {
      setErroApi(erro.message); // ex.: "Este e-mail já está cadastrado."
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1 className="entrada-titulo">Crie sua conta.</h1>
      <p className="entrada-subtitulo">Organize o dia, encontre seu ritmo e aprenda um pouco mais.</p>

      <form onSubmit={aoEnviar} noValidate className="formulario">
        <ErroFormulario mensagem={erroApi} />

        <Campo id="nome" rotulo="Nome" erro={erros.nome}>
          <input id="nome" name="nome" autoComplete="name" className="campo-input"
            value={campos.nome} onChange={aoDigitar} aria-invalid={Boolean(erros.nome)} />
        </Campo>

        <Campo id="email" rotulo="E-mail" erro={erros.email}>
          <input id="email" name="email" type="email" autoComplete="email" className="campo-input"
            value={campos.email} onChange={aoDigitar} aria-invalid={Boolean(erros.email)} />
        </Campo>

        <Campo id="senha" rotulo="Senha" erro={erros.senha} dica={`Pelo menos ${SENHA_MINIMO} caracteres.`}>
          <input id="senha" name="senha" type="password" autoComplete="new-password" className="campo-input"
            value={campos.senha} onChange={aoDigitar} aria-invalid={Boolean(erros.senha)} />
        </Campo>

        <Campo id="confirmarSenha" rotulo="Confirme a senha" erro={erros.confirmarSenha}>
          <input id="confirmarSenha" name="confirmarSenha" type="password" autoComplete="new-password"
            className="campo-input" value={campos.confirmarSenha} onChange={aoDigitar}
            aria-invalid={Boolean(erros.confirmarSenha)} />
        </Campo>

        <button type="submit" className="botao-primario botao-largo" disabled={enviando}>
          {enviando ? "Criando conta..." : "Criar conta"}
        </button>
      </form>

      <p className="entrada-rodape">
        Já tem conta? <Link href="/login">Entrar</Link>
      </p>
    </>
  );
}
