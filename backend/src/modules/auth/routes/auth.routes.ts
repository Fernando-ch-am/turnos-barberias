import { Router } from 'express';
import { requireAuth } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validate';
import { loginLimiter, registroLimiter } from '../../../shared/middlewares/rateLimit';
import { loginSchema, registroSchema } from '../dto/auth.dto';
import * as controller from '../controller/auth.controller';

export const authRouter = Router();

authRouter.post('/registro', registroLimiter, validate({ body: registroSchema }), controller.registro);

authRouter.post('/login', loginLimiter, validate({ body: loginSchema }), controller.login);

authRouter.get('/me', requireAuth, controller.me);