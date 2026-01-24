"use client";

import { useState } from "react";
import { RegisterInput, registerSchema } from "../../lib/validators/auth";
import { criarUsuario } from "../../lib/api/auth/registerHandler";
import { authButton } from "../ui/styles";
import { User, AtSign, Lock, ArrowRight } from "lucide-react";
import { AuthField } from "./AuthInput"; 

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  const [errors, setErrors] = useState<Partial<Record<keyof RegisterInput, string>>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setStatus("");
  
    const validation = registerSchema.safeParse({ name, username, password });
  
    if (!validation.success) {
      const formattedErrors: Partial<Record<keyof RegisterInput, string>> = {};
      
      validation.error.issues.forEach((issue) => {
        const field = issue.path[0] as keyof RegisterInput;
        formattedErrors[field] = issue.message;
      });
  
      setErrors(formattedErrors);
      return;
    }

    await criarUsuario(name, username, password, setStatus);
    
    if (status.includes("sucesso")) {
      setName(""); 
      setUsername(""); 
      setPassword("");
    }
  };

  return (
    <div className="flex flex-col w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        
        <AuthField
          label="Nome Completo"
          icon={User}
          placeholder="Ex: João Silva"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />

        <AuthField
          label="Usuário"
          icon={AtSign}
          placeholder="Ex: joao.silva"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          error={errors.username}
        />

        <AuthField
          label="Senha"
          icon={Lock}
          type="password"
          placeholder="••••••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />

        <button className={authButton} type="submit">
          Criar Conta
          <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </form>

      {status && (
        <p className={`mt-4 text-center text-sm font-medium ${
          status.toLowerCase().includes("sucesso") ? "text-green-600" : "text-red-500"
        }`}>
          {status}
        </p>
      )}
    </div>
  );
}