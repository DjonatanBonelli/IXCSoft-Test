"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authInput, authButton } from "../ui/styles";
import { loginUsuario } from "../../lib/api/auth/loginHandler"; 
import { useAuth } from '../../app/providers/AuthProvider';

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [senha, setSenha] = useState("");
  const [status, setStatus] = useState("");
  const { refreshUser } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await loginUsuario(username, senha, router, refreshUser, setStatus);
  };

  const isSuccess = status.toLowerCase().includes("sucesso");

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold text-gray-600 ml-1">Username</label>
        <input
          className={authInput}
          type="text"
          placeholder="joao.silva"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </div>

      <div className="flex flex-col gap-1">
        <label className="text-xs font-bold text-gray-600 ml-1">Senha</label>
        <input
          className={authInput}
          type="password"
          placeholder="••••••••••••"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
      </div>

      <div className="flex items-center gap-2 mt-2">
        <input type="checkbox" id="keep" className="size-4 rounded border-gray-300 accent-purple-600" />
        <label htmlFor="keep" className="text-xs font-bold text-gray-600">
          Continuar conectado
        </label>
      </div>

      <button className={authButton} type="submit">
        Acessar <span className="text-xl">→</span>
      </button>

      {status && (
        <p className={`text-sm mt-2 font-semibold ${isSuccess ? "text-green-600" : "text-red-600"}`}>
          {status}
        </p>
      )}
    </form>
  );
}