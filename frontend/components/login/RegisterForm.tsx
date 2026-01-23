"use client";
import { useState } from "react";
import { criarUsuario } from "../../lib/api/auth/registerHandler";
import { authInput, authButton } from "../ui/styles";
import { User, AtSign, Lock, ArrowRight } from "lucide-react"; 

export default function RegisterForm() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await criarUsuario(name, username, password, setStatus);
    setName(""); 
    setUsername(""); 
    setPassword("");
  };

  return (
    <div className="flex flex-col w-full">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        
        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-gray-600 ml-1 tracking-wider">
            Nome Completo
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-4" />
            <input 
              type="text" 
              placeholder="Ex: João Silva" 
              className={`${authInput} pl-10`} 
              value={name} 
              onChange={e => setName(e.target.value)} 
              required 
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-gray-600 ml-1 tracking-wider">
            Usuário
          </label>
          <div className="relative">
            <AtSign className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-4" />
            <input 
              type="text" 
              placeholder="Ex: joao.silva" 
              className={`${authInput} pl-10`}
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required 
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-bold text-gray-600 ml-1 tracking-wider">
            Senha
          </label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-4" />
            <input 
              type="password" 
              placeholder="••••••••••••" 
              className={`${authInput} pl-10`}
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
          </div>
        </div>

        <button className={authButton} type="submit">
          Criar Conta
          <ArrowRight className="size-5 group-hover:translate-x-1 transition-transform" />
        </button>
      </form>

      {status && (
        <p className={`mt-4 text-center text-sm font-medium ${status.includes("sucesso") ? "text-green-600" : "text-red-500"}`}>
          {status}
        </p>
      )}
    </div>
  );
}