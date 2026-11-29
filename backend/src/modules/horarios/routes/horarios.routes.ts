import { Router } from 'express';
import { requireAuth, requireRole } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validate';
import { crearHorarioSchema, editarHorarioSchema } from '../dto/horarios.dto';
import * as controller from '../controller/horarios.controller';


export const horariosRouter = Router();

horariosRouter.get('/peluqueria/:peluqueriaId', controller.listarPorPeluqueria);

horariosRouter.post(
    '/',
    requireAuth,
    requireRole('profesional'),
    validate({ body: crearHorarioSchema }),
    controller.crear,
);

horariosRouter.patch(
    '/:id',
    requireAuth,
    requireRole('profesional'),
    validate({ body: editarHorarioSchema }),
    controller.editar,
);

horariosRouter.delete('/:id', requireAuth, requireRole('profesional'), controller.borrar);