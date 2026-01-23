"use client";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export const criarUsuario = async (name: string, username: string, password: string, setStatus?: (msg: string) => void) => {
  try {
    setStatus?.("Enviando...");
    const res = await fetch(`${BACKEND_URL}/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        username,
        password,
      }),
      credentials: "include",
    });

    if (!res.ok) throw new Error("Erro ao criar usuário");
    
    setStatus?.("Usuário registrado!");

  } catch (err) {
    console.error(err);
    setStatus?.("Erro ao criar usuário");
  }
};