import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../../config/env';
import { AppError } from '../../../shared/errors/AppError';
import type { Rol } from '../../../types/express';
import type {
    AuthResponseDTO,
    LoginDTO,
    RegistroDTO,
    UsuarioResponseDTO,
} from '../dto/auth.dto';
import * as authRepo from '../repository/auth.repository';

const SALT_ROUNDS = 10;

function firmarToken(usuario: { id: number; rol: Rol }): string {
    return jwt.sign({ id: usuario.id, rol: usuario.rol }, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
    });
}

export async function registrar(data: RegistroDTO): Promise<AuthResponseDTO> {
    const existente = await authRepo.buscarPorEmail(data.email);
    if (existente) throw AppError.conflict('Ya existe una cuenta con ese email');

    const contrasenaHash = await bcrypt.hash(data.contrasena, SALT_ROUNDS);

    try {
        const usuario = await authRepo.crear({
            nombre: data.nombre,
            email: data.email,
            contrasenaHash,
            rol: data.rol,
        });
        return { token: firmarToken(usuario), usuario };
    } catch (error) {
        if ((error as { code?: string }).code === '23505') {
            throw AppError.conflict('Ya existe una cuenta con ese email');
        }
        throw error;
    }
}

export async function login(data: LoginDTO): Promise<AuthResponseDTO> {
    const registro = await authRepo.buscarPorEmail(data.email);

    const credencialesInvalidas = AppError.unauthorized('Email o contraseña incorrectos');

    if (!registro) throw credencialesInvalidas;

    const coincide = await bcrypt.compare(data.contrasena, registro.contrasenaHash);
    if (!coincide) throw credencialesInvalidas;

    const usuario: UsuarioResponseDTO = {
        id: registro.id,
        nombre: registro.nombre,
        email: registro.email,
        rol: registro.rol,
    };
    return { token: firmarToken(usuario), usuario };
}

export async function obtenerUsuarioActual(id: number): Promise<UsuarioResponseDTO> {
    const usuario = await authRepo.buscarPorId(id);
    if (!usuario) throw AppError.unauthorized('El usuario ya no existe');
    return usuario;
}