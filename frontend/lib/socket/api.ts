const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001';

export const api = async (
  url: string,
  options: RequestInit = {}
) => {
  const res = await fetch(`${BACKEND_URL}${url}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!res.ok) {
    throw new Error('API error');
  }

  return res.json();
};


export const getToken = async (): Promise<string | null> => {
  try {
    const res = await fetch(`${BACKEND_URL}/api/auth/socket-token`, {
      credentials: 'include',
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    return data.token || null;
  } catch (error) {
    console.error('Erro ao obter token:', error);
    return null;
  }
};
