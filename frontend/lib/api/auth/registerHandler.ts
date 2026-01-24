"use client";

export const criarUsuario = async (name: string, username: string, password: string, setStatus?: (msg: string) => void) => {
  try {
    setStatus?.("Enviando...");
    const res = await fetch(`/api/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        username,
        password,
      }),
      credentials: "include",
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.error || "Erro ao criar usuário");
    }
    
    const data = await res.json();
    setStatus?.(data.message || "Usuário registrado! Faça login para continuar.");

  } catch (err: any) {
    console.error(err);
    setStatus?.(err.message || "Erro ao criar usuário");
  }
};