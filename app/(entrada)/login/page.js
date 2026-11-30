// =========================================================
// /login — Entrar na conta (RF003)
// =========================================================
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/ProvedorAuth";
import { Campo, ErroFormulario } from "@/components/Campos";
import { validarLogin, semErros } from "@/lib/validacao";

export default function PaginaLogin() {
  const { entrar, usuario, pronto } = useAuth();
  const router = useRouter();

  // Um objeto com todos os campos do formulário
  const [campos, setCampos] = useState({ email: "", senha: "" });
  const [erros, setErros] = useState({});
  const [erroApi, setErroApi] = useState("");
  const [enviando, setEnviando] = useState(false);

  // Quem já está logado não precisa ver o login
  useEffect(() => {
    if (pronto && usuario) router.replace("/");
  }, [pronto, usuario, router]);

  // Atualiza só o campo que mudou. [e.target.name] usa o atributo "name" do input.
  function aoDigitar(e) {
    setCampos({ ...campos, [e.target.name]: e.target.value });
    // Apaga o erro do campo que a pessoa está corrigindo
    setErros((anteriores) => ({ ...anteriores, [e.target.name]: undefined }));
  }

  async function aoEnviar(e) {
    e.preventDefault(); // impede o navegador de recarregar a página
    setErroApi("");

    // 1) Valida no front-end
    const novosErros = validarLogin(campos);
    setErros(novosErros);
    if (!semErros(novosErros)) return;

    // 2) Envia para a API
    setEnviando(true);
    try {
      await entrar(campos.email, campos.senha);
      router.replace("/");
    } catch (erro) {
      setErroApi(erro.message); // ex.: "E-mail ou senha incorretos."
    } finally {
      setEnviando(false);
    }
  }

  return (
    <>
      <h1 className="entrada-titulo">Que bom te ver de novo.</h1>
      <p className="entrada-subtitulo">Entre para continuar organizando seus estudos.</p>

      {/* noValidate: desliga a validação do navegador, para usarmos a nossa */}
      <form onSubmit={aoEnviar} noValidate className="formulario">
        <ErroFormulario mensagem={erroApi} />

        <Campo id="email" rotulo="E-mail" erro={erros.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            className="campo-input"
            value={campos.email}
            onChange={aoDigitar}
            aria-invalid={Boolean(erros.email)}
          />
        </Campo>

        <Campo id="senha" rotulo="Senha" erro={erros.senha}>
          <input
            id="senha"
            name="senha"
            type="password"
            autoComplete="current-password"
            className="campo-input"
            value={campos.senha}
            onChange={aoDigitar}
            aria-invalid={Boolean(erros.senha)}
          />
        </Campo>

        <button type="submit" className="botao-primario botao-largo" disabled={enviando}>
          {enviando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <p className="entrada-rodape">
        Ainda não tem conta? <Link href="/cadastro">Criar conta</Link>
      </p>

    </>
  );
}
