import { Request, Response } from 'express';
import passport from '../../auth/passport';

export const socketToken = [
  passport.authenticate('jwt', { session: false }),
  (req: Request & { user?: any; cookies?: any }, res: Response) => {
    try {

      const token = req.cookies?.jwt || (req as any).signedCookies?.jwt;

      if (!token) {
        return res.status(401).json({ error: 'Token não encontrado' });
      }

      return res.json({ token });
    } catch (error) {
      console.error('Erro ao obter token para socket:', error);
      return res.status(500).json({ error: 'Erro ao obter token' });
    }
  },
];

