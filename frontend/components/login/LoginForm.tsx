"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authButton } from "../ui/styles";
import { loginUsuario } from "../../lib/api/auth/loginHandler"; 
import { useAuth } from '../../app/providers/AuthProvider';
import { AuthField } from "./AuthInput";
import { AtSign, Lock } from "lucide-react"; 
import { loginSchema, LoginInput } from "../../lib/validators/auth"; 

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [senha, setSenha] = useState("");
  const [status, setStatus] = useState("");
  
  const [errors, setErrors] = useState<Partial<Record<keyof LoginInput, string>>>({});
  
  const { refreshUser } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrors({}); 
    setStatus("");

    const validation = loginSchema.safeParse({ username, password: senha });

    if (!validation.success) {
      const formattedErrors: Partial<Record<keyof LoginInput, string>> = {};
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof LoginInput;
        formattedErrors[field] = issue.message;
      });
      setErrors(formattedErrors);
      return;
    }


    await loginUsuario(username, senha, router, refreshUser, setStatus);
  };

  const isSuccess = status.toLowerCase().includes("sucesso");

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <AuthField
        label="Username"
        icon={AtSign}
        placeholder="Seu usuário"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        error={errors.username} 
      />

      <AuthField
        label="Senha"
        icon={Lock} 
        type="password"
        placeholder="Sua senha"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
        error={errors.password}
      />

      <div className="flex items-center gap-2 mt-1">
        <input type="checkbox" id="keep" className="size-4 rounded border-gray-300 accent-purple-600 cursor-pointer" />
        <label htmlFor="keep" className="text-xs font-bold text-gray-600 cursor-pointer">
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