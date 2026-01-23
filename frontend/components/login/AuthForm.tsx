"use client";
import { useState } from "react";
import { authCard, footerLink } from "../ui/styles";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";

export default function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");

  return (

    <div className="flex items-center justify-center min-h-screen p-6">
      
      <div className={authCard}>
        <div className="pt-14 pb-8 px-10 text-center">

          <h1 className="text-3xl font-black text-gray-900 mb-2">
            {mode === "login" ? "Acesse sua conta" : "Criar uma nova conta"}
          </h1>
          <p className="text-gray-500 text-sm">
            {mode === "login" ? "Insira suas credenciais" : "Cadastre-se abaixo"}
          </p>
        </div>

        <div className="px-10 pb-10">
          {mode === "login" ? <LoginForm /> : <RegisterForm />}
        </div>

        <button 
          type="button"
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          className={footerLink}
        >
          {mode === "login" ? "Criar uma nova conta" : "Já tenho uma conta"}
        </button>
      </div>
    </div>
  );
}