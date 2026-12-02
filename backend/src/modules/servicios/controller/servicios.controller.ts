import type { Request, Response } from 'express';
import { AppError } from '../../../shared/errors/AppError';
import { idParamSchema, peluqueriaIdParamSchema } from '../dto/servicios.dto';
import * as serviciosService from '../service/servicios.service';

// POST /api/servicios
export async function crear(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    const servicio = await serviciosService.crearServicio(req.user.id, req.body);
    res.status(201).json(servicio);
}

export async function listarPorPeluqueria(req: Request, res: Response) {
    const { peluqueriaId } = peluqueriaIdParamSchema.parse(req.params);

    res.json(await serviciosService.listarServiciosDePeluqueria(peluqueriaId));
}

export async function obtener(req: Request, res: Response) {
    const { id } = idParamSchema.parse(req.params);

    res.json(await serviciosService.obtenerServicio(id));
}

export async function editar(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    const { id } = idParamSchema.parse(req.params);

    res.json(await serviciosService.editarServicio(req.user.id, id, req.body));
}

export async function desactivar(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    const { id } = idParamSchema.parse(req.params);

    await serviciosService.desactivarServicio(req.user.id, id);
    res.status(204).send();
}