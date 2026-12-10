import type { Request, Response } from 'express';
import { AppError } from '../../../shared/errors/AppError';
import * as usuariosService from '../service/usuarios.service';

// GET /api/usuarios/me
export async function obtenerPerfil(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    res.json(await usuariosService.obtenerPerfil(req.user.id));
}

// PATCH /api/usuarios/me
export async function editarPerfil(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    res.json(await usuariosService.editarPerfil(req.user.id, req.body));
}