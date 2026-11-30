// =========================================================
// /configuracoes — Perfil do usuário (RF002), tema e sair
// =========================================================
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import BarraTopo from "@/components/BarraTopo";
import { CabecalhoPagina } from "@/components/Pecas";
import { Campo, ErroFormulario } from "@/components/Campos";
import { useAuth } from "@/components/ProvedorAuth";
import { useTema } from "@/components/ProvedorTema";
import { validarUsuario, semErros, SENHA_MINIMO } from "@/lib/validacao";

export default function PaginaConfiguracoes() {
  const { usuario, atualizarPerfil, sair } = useAuth();
  const { tema, mudarTema } = useTema();
  const router = useRouter();

  // O formulário começa preenchido com os dados atuais do usuário
  const [campos, setCampos] = useState({
    nome: usuario.nome,
    email: usuario.email,
    senha: "",
    confirmarSenha: "",
  });
  const [erros, setErros] = useState({});
  const [erroApi, setErroApi] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [enviando, setEnviando] = useState(false);

  function aoDigitar(e) {
    setCampos({ ...campos, [e.target.name]: e.target.value });
    // Apaga o erro do campo que a pessoa está corrigindo
    setErros((anteriores) => ({ ...anteriores, [e.target.name]: undefined }));
    setSucesso("");
  }

  async function aoSalvar(e) {
    e.preventDefault();
    setErroApi("");
    setSucesso("");

    // false = a senha é opcional aqui (só muda se for preenchida)
    const novosErros = validarUsuario(campos, false);
    setErros(novosErros);
    if (!semErros(novosErros)) return;

    setEnviando(true);
    try {
      // Só enviamos a senha se a pessoa digitou uma nova
      const dados = { nome: campos.nome, email: campos.email };
      if (campos.senha) dados.senha = campos.senha;
      await atualizarPerfil(dados);
      setCampos({ ...campos, senha: "", confirmarSenha: "" });
      setSucesso("Dados atualizados.");
    } catch (erro) {
      setErroApi(erro.message);
    } finally {
      setEnviando(false);
    }
  }

  function aoSair() {
    sair();
    router.replace("/login");
  }

  return (
    <>
      <BarraTopo pagina="Configurações" />
      <CabecalhoPagina titulo="Configurações" subtitulo="Seus dados, sua conta e a aparência do site." />

      <div className="configuracoes">
        <section className="card">
          <h2 className="titulo-secao">Seu perfil</h2>
          <form onSubmit={aoSalvar} noValidate className="formulario">
            <ErroFormulario mensagem={erroApi} />

            <Campo id="nome" rotulo="Nome" erro={erros.nome}>
              <input id="nome" name="nome" autoComplete="name" className="campo-input"
                value={campos.nome} onChange={aoDigitar} aria-invalid={Boolean(erros.nome)} />
            </Campo>

            <Campo id="email" rotulo="E-mail" erro={erros.email}>
              <input id="email" name="email" type="email" autoComplete="email" className="campo-input"
                value={campos.email} onChange={aoDigitar} aria-invalid={Boolean(erros.email)} />
            </Campo>

            <div className="formulario-linha">
              <Campo id="senha" rotulo="Nova senha" erro={erros.senha}
                dica={`Deixe em branco para manter a atual. Mínimo de ${SENHA_MINIMO} caracteres.`}>
                <input id="senha" name="senha" type="password" autoComplete="new-password"
                  className="campo-input" value={campos.senha} onChange={aoDigitar}
                  aria-invalid={Boolean(erros.senha)} />
              </Campo>
              <Campo id="confirmarSenha" rotulo="Confirme a nova senha" erro={erros.confirmarSenha}>
                <input id="confirmarSenha" name="confirmarSenha" type="password" autoComplete="new-password"
                  className="campo-input" value={campos.confirmarSenha} onChange={aoDigitar}
                  aria-invalid={Boolean(erros.confirmarSenha)} />
              </Campo>
            </div>

            <div className="formulario-acoes">
              {sucesso && <p className="mensagem-sucesso" role="status">{sucesso}</p>}
              <button type="submit" className="botao-primario botao-medio" disabled={enviando}>
                {enviando ? "Salvando..." : "Salvar alterações"}
              </button>
            </div>
          </form>
        </section>

        <div className="configuracoes-coluna">
          <section className="card">
            <h2 className="titulo-secao">Aparência</h2>
            <p className="texto-apoio">Escolha o tema do site. Também dá para trocar pelo ícone no topo.</p>
            <div className="opcoes-tema" role="radiogroup" aria-label="Tema">
              <label className={`opcao-tema ${tema === "claro" ? "ativa" : ""}`}>
                <input type="radio" name="tema" value="claro" checked={tema === "claro"}
                  onChange={() => mudarTema("claro")} />
                Claro
              </label>
              <label className={`opcao-tema ${tema === "escuro" ? "ativa" : ""}`}>
                <input type="radio" name="tema" value="escuro" checked={tema === "escuro"}
                  onChange={() => mudarTema("escuro")} />
                Escuro
              </label>
            </div>
          </section>

          <section className="card">
            <h2 className="titulo-secao">Conta</h2>
            <p className="texto-apoio">Você entrou como {usuario.email}.</p>
            <button type="button" className="botao-secundario" onClick={aoSair}>
              Sair da conta
            </button>
          </section>
        </div>
      </div>
    </>
  );
}
