import { Router } from 'express';
import { requireAuth } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validate';
import { editarPerfilSchema } from '../dto/usuarios.dto';
import * as controller from '../controller/usuarios.controller';

export const usuariosRouter = Router();

usuariosRouter.get('/me', requireAuth, controller.obtenerPerfil);

usuariosRouter.patch(
    '/me',
    requireAuth,
    validate({ body: editarPerfilSchema }),
    controller.editarPerfil,
);