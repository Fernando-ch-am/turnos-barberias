import { Router } from 'express';
import { requireAuth, requireRole } from '../../../shared/middlewares/auth';
import { validate } from '../../../shared/middlewares/validate';
import {
    cambiarActivoSchema,
    crearEstablecimientoSchema,
    editarEstablecimientoSchema,
} from '../dto/establecimientos.dto';
import * as controller from '../controller/establecimientos.controller';

export const establecimientosRouter = Router();

// Públicas
establecimientosRouter.get('/', controller.listar);

establecimientosRouter.get('/mio', requireAuth, requireRole('profesional'), controller.obtenerMio);

establecimientosRouter.get('/:id', controller.obtener);

// Solo profesionales
establecimientosRouter.post(
    '/',
    requireAuth,
    requireRole('profesional'),
    validate({ body: crearEstablecimientoSchema }),
    controller.crear,
);

establecimientosRouter.patch(
    '/:id',
    requireAuth,
    requireRole('profesional'),
    validate({ body: editarEstablecimientoSchema }),
    controller.editar,
);

establecimientosRouter.patch(
    '/:id/activo',
    requireAuth,
    requireRole('profesional'),
    validate({ body: cambiarActivoSchema }),
    controller.cambiarActivo,
);