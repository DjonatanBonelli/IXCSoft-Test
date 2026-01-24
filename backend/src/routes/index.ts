import { Router, Request, Response } from 'express';
import { register } from './auth/register';
import { login } from './auth/login';
import { me } from './auth/me';
import { socketToken } from './auth/socket-token';
import { logout } from './auth/logout';
import messagesRouter from './chat/messages';
import usersRouter from './chat/users';
import passport from 'passport';
const router = Router();

router.get('/', (req: Request, res: Response) => {
  res.json({ message: 'API funcionando' });
});

router.post("/login", login);
router.post("/register", register);

router.use(passport.authenticate('jwt', { session: false }));

router.post("/auth/logout", logout);
router.get('/auth/me', me);
router.get("/auth/socket-token", ...socketToken);

router.use("/chat/messages", messagesRouter);
router.use("/chat/users", usersRouter);

export default router;