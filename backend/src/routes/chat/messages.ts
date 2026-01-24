import { Router, Request, Response } from 'express';
import { getMessages } from '../../services/message.service';

const router = Router();

router.get('/:otherUserId', async (req: Request, res: Response) => {
  try {

    const userId = (req as any).user?.userId;
    const { otherUserId } = req.params;

    const messages = await getMessages(userId, otherUserId);
    return res.json(messages);
  } catch (error) {
    console.error('Erro ao buscar mensagens:', error);
    return res.status(500).json({ error: 'Erro ao buscar mensagens' });
  }
});

export default router;

