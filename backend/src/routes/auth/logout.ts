import { Request, Response } from 'express';

export const logout = (req: Request, res: Response) => {
  res
    .clearCookie('jwt', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
    })
    .status(200)
    .json({ message: 'Logout realizado com sucesso' });
};