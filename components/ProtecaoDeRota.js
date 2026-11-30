// =========================================================
// ProtecaoDeRota.js — impede visitantes de ver as telas internas (RF009)
// ---------------------------------------------------------
// Se não houver usuário logado, manda para /login.
// Observação: isso protege a INTERFACE. Quem protege os DADOS
// de verdade é a API, que recusa requisições sem token (401).
// =========================================================
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./ProvedorAuth";

export default function ProtecaoDeRota({ children }) {
  const { usuario, pronto } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // router.replace troca de página sem deixar a anterior no "voltar"
    if (pronto && !usuario) router.replace("/login");
  }, [pronto, usuario, router]);

  // Enquanto confere (ou enquanto redireciona), não mostra nada
  if (!pronto || !usuario) return null;
  return children;
}
