import type { Request, Response } from 'express';
import { AppError } from '../../../shared/errors/AppError';
import * as authService from '../service/auth.service';

// POST /api/auth/registro
export async function registro(req: Request, res: Response) {
    const resultado = await authService.registrar(req.body);
    res.status(201).json(resultado);
}

// POST /api/auth/login
export async function login(req: Request, res: Response) {
    const resultado = await authService.login(req.body);
    res.json(resultado);
}

// GET /api/auth/me
export async function me(req: Request, res: Response) {
    if (!req.user) throw AppError.unauthorized();

    res.json(await authService.obtenerUsuarioActual(req.user.id));
}