import { Request, Response } from "express";
import User from "../../models/user";

interface RegisterInput {
  name: string;
  username: string;
  password: string;
}

export async function register(req: Request, res: Response) {
  const { name, username, password } = req.body as RegisterInput;
 
  try {

    const exists = await User.exists({ username });
    if (exists) {
      return res
        .status(409)
        .json({ error: "Username indisponível" });
    }

    const user = await User.create({
      name,
      username,
      password,
    });

    return res.status(201).json({
      user_id: user._id,
      message: "Usuário criado com sucesso. Faça login para continuar.",
    });

  } catch (err) {
    console.error("Erro ao registrar usuário:", err);
    return res
      .status(500)
      .json({ error: "Erro no banco" });
  }
}
