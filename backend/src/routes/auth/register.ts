import { Request, Response } from "express";
import jwt from "jsonwebtoken";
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
        .json({ error: "Nome de usuário indisponível" });
    }

    const user = await User.create({
      name,
      username,
      password,
    });

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET as string,
      { expiresIn: "24h" }
    );

    return res
      .status(201)
      .cookie("jwt", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 3600 * 1000,
      })
      .json({
        token,
        user_id: user._id,
      });

  } catch (err) {
    console.error("Erro ao registrar usuário:", err);
    return res
      .status(500)
      .json({ error: "Erro no banco" });
  }
}
