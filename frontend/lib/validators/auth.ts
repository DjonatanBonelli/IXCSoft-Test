import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(3, "O nome deve ter pelo menos 3 caracteres").max(50),
  username: z
    .string()
    .min(3, "O usuário deve ter pelo menos 3 caracteres")
    .regex(/^[a-zA-Z0-9._]+$/, "Use apenas letras, números, pontos ou underscores")
    .transform(val => val.toLowerCase()), 
  password: z.string().min(6, "A senha deve ter no mínimo 6 caracteres"),
});

export const loginSchema = z.object({
    username: z.string().min(1, "Usuário é obrigatório"),
    password: z.string().min(1, "Senha é obrigatória"),
  });
  
  export type LoginInput = z.infer<typeof loginSchema>;

export type RegisterInput = z.infer<typeof registerSchema>;