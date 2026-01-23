const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export const loginUsuario = async (
    username: string,
    senha: string,
    router: any, 
    setStatus?: (msg: string) => void
  ) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, senha }),
        credentials: "include",
      });
  
      if (!res.ok) throw new Error("Credenciais inválidas");
  
      if (setStatus) setStatus("Login realizado com sucesso!");
      router.push("/chat"); 
      
    } catch (err) {
      console.error(err);
      if (setStatus) setStatus("Erro ao realizar login");
    }
  };
