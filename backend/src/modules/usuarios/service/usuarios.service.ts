import { AppError } from '../../../shared/errors/AppError';
import type { UsuarioResponseDTO } from '../../auth/dto/auth.dto';
import type { EditarPerfilDTO } from '../dto/usuarios.dto';
import * as usuariosRepo from '../repository/usuarios.repository';

export async function obtenerPerfil(id: number): Promise<UsuarioResponseDTO> {
    const usuario = await usuariosRepo.buscarPorId(id);
    if (!usuario) throw AppError.notFound('Usuario no encontrado');
    return usuario;
}

export async function editarPerfil(
    id: number,
    data: EditarPerfilDTO,
): Promise<UsuarioResponseDTO> {
    try {
        const usuario = await usuariosRepo.actualizar(id, data);
        if (!usuario) throw AppError.notFound('Usuario no encontrado');
        return usuario;
    } catch (error) {
        // 23505 = violación de UNIQUE en Postgres: el email ya lo usa otra cuenta
        if ((error as { code?: string }).code === '23505') {
            throw AppError.conflict('Ya existe una cuenta con ese email');
        }
        throw error;
    }
}