import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../../models/user";
import bcrypt from "bcrypt"; 

export async function login(req: Request, res: Response) {
  const { username, password } = req.body;

  try {

    const user = await User.findOne({ username }).select("+password"); 

    if (!user) {
      return res.status(401).json({ error: "Credenciais inválidas" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({ error: "Credenciais inválidas" });
    }

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET as string,
      { expiresIn: "24h" }
    );

    return res
      .status(200)
      .cookie("jwt", token, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 3600 * 1000,
      })
      .json({ user_id: user._id });
      
  } catch (err) {
    console.error("Erro no login:", err);
    return res.status(500).json({ error: "Erro no banco" });
  }
}