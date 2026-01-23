import { Router, Request, Response } from 'express';
import { getMessages, getUnreadCount } from '../services/message.service';
import passport from 'passport';

const router = Router();

// Middleware de autenticação
router.use(passport.authenticate('jwt', { session: false }));

// Buscar mensagens entre dois usuários
router.get('/:otherUserId', async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).userId;
    const { otherUserId } = req.params;

    const messages = await getMessages(userId, otherUserId);
    return res.json(messages);
  } catch (error) {
    console.error('Erro ao buscar mensagens:', error);
    return res.status(500).json({ error: 'Erro ao buscar mensagens' });
  }
});

// Contar mensagens não lidas
router.get('/unread/count', async (req: Request, res: Response) => {
  try {
    const userId = (req.user as any).userId;
    const count = await getUnreadCount(userId);
    return res.json({ count });
  } catch (error) {
    console.error('Erro ao contar mensagens não lidas:', error);
    return res.status(500).json({ error: 'Erro ao contar mensagens' });
  }
});

export default router;

