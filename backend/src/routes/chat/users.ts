import { Router, Request, Response } from 'express';
import { getAllUsers } from '../../services/user.service';
import passport from 'passport';
import { onlineUsers } from '../../sockets';

const router = Router();

router.use(passport.authenticate('jwt', { session: false }));

// Busca todos os usuários
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).userId;
    const users = await getAllUsers(userId);

    // Adiciona status online/offline
    const usersWithStatus = users.map((user: any) => ({
      ...user,
      online: onlineUsers.has(user._id.toString()),
    }));

    return res.json(usersWithStatus);
  } catch (error) {
    console.error('Erro ao buscar usuários:', error);
    return res.status(500).json({ error: 'Erro ao buscar usuários' });
  }
});

export default router;

