export const loginUsuario = async (
  username: string,
  password: string,
  router: any,
  refreshUser: () => Promise<void>,
  setStatus?: (msg: string) => void
) => {
  try {
    const res = await fetch(`/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password }),
      credentials: 'include',
    });

    if (!res.ok) throw new Error('Credenciais inválidas');

    await refreshUser();

    if (setStatus) setStatus('Login realizado com sucesso!');
    router.push('/chat');
  } catch (err) {
    console.error(err);
    if (setStatus) setStatus('Erro ao realizar login');
  }
};