import type { Request, Response } from 'express';
import { AppError } from '../../../shared/errors/AppError';
import { idParamSchema } from '../dto/establecimientos.dto';
import * as establecimientosService from '../service/establecimientos.service';

// GET /api/establecimientos
export async function listar(_req: Request, res: Response) {
    res.json(await establecimientosService.listarPublicos());
}

// GET /api/establecimientos/mio
export async function obtenerMio(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    res.json(await establecimientosService.obtenerMio(req.user.id));
}

// GET /api/establecimientos/:id
export async function obtener(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);

    res.json(await establecimientosService.obtenerPublico(id));
}

// POST /api/establecimientos
export async function crear(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    const creado = await establecimientosService.crear(req.user.id, req.body);
    res.status(201).json(creado);
}

// PATCH /api/establecimientos/:id
export async function editar(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();
    const { id } = idParamSchema.parse(req.params);

    res.json(await establecimientosService.editar(id, req.user.id, req.body));
}

// PATCH /api/establecimientos/:id/activo
export async function cambiarActivo(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();
    const { id } = idParamSchema.parse(req.params);

    res.json(await establecimientosService.cambiarActivo(id, req.user.id, req.body.activo));
}