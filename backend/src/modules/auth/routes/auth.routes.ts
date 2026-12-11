import { Router } from 'express';
import { requireAuth } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validate';
import { loginSchema, registroSchema } from '../dto/auth.dto';
import * as controller from '../controller/auth.controller';

export const authRouter = Router();

authRouter.post('/registro', validate({ body: registroSchema }), controller.registro);

authRouter.post('/login', validate({ body: loginSchema }), controller.login);

authRouter.get('/me', requireAuth, controller.me);