import { Request, Response } from 'express';
import passport from '../../auth/passport';
import User from '../../models/user';

export const me = [
  passport.authenticate('jwt', { session: false }),
  async (req: Request & { user?: any }, res: Response) => {
    try {
      const userId = req.user?.userId;
      const user = await User.findById(userId).select('name username _id').lean();

      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      return res.json({
        id: user._id,
        name: user.name,
        username: user.username,
      });
    } catch (error) {
      console.error('Erro ao buscar usuário:', error);
      return res.status(500).json({ error: 'Erro ao buscar usuário' });
    }
  },
];

