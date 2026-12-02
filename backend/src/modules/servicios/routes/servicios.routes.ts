import { Router } from 'express';
import { requireAuth, requireRole } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validate';
import { crearServicioSchema, editarServicioSchema } from '../dto/servicios.dto';
import * as controller from '../controller/servicios.controller';

export const serviciosRouter = Router();

serviciosRouter.get('/peluqueria/:peluqueriaId', controller.listarPorPeluqueria);

serviciosRouter.get('/:id', controller.obtener);

serviciosRouter.post(
    '/',
    requireAuth,
    requireRole('profesional'),
    validate({ body: crearServicioSchema }),
    controller.crear,
);

serviciosRouter.patch(
    '/:id',
    requireAuth,
    requireRole('profesional'),
    validate({ body: editarServicioSchema }),
    controller.editar,
);

serviciosRouter.delete('/:id', requireAuth, requireRole('profesional'), controller.desactivar);