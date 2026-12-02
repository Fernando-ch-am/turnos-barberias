import type { Request, Response } from 'express';
import { AppError } from '../../../shared/errors/AppError';
import * as horariosService from '../service/horarios.service';
import { idParamSchema, peluqueriaIdParamSchema } from '../dto/horarios.dto';


export async function crear(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    const horario = await horariosService.crearHorario(req.user.id, req.body);
    res.status(201).json(horario);
}

export async function listarPorPeluqueria(req: Request, res: Response) {
    const { peluqueriaId } = peluqueriaIdParamSchema.parse(req.params);

    res.json(await horariosService.listarHorariosDePeluqueria(peluqueriaId));
}

export async function editar(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    const { id } = idParamSchema.parse(req.params);

    res.json(await horariosService.editarHorario(req.user.id, id, req.body));
}

export async function borrar(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    const { id } = idParamSchema.parse(req.params);

    await horariosService.borrarHorario(req.user.id, id);
    res.status(204).send();
}