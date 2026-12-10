import { pool } from '../../../config/db';
import type { Rol } from '../../../types/express';
import type { UsuarioResponseDTO } from '../../auth/dto/auth.dto';
import type { EditarPerfilDTO } from '../dto/usuarios.dto';

type UsuarioRow = {
    id: number;
    nombre: string;
    email: string;
    rol: Rol;
};

const toDTO = (row: UsuarioRow): UsuarioResponseDTO => ({
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    rol: row.rol,
});

export async function buscarPorId(id: number): Promise<UsuarioResponseDTO | null> {
    const { rows } = await pool.query<UsuarioRow>(
        `SELECT id, nombre, email, rol
        FROM usuario
        WHERE id = $1`,
        [id],
    );
    return rows.length > 0 ? toDTO(rows[0]) : null;
}

export async function actualizar(
    id: number,
    data: EditarPerfilDTO,
): Promise<UsuarioResponseDTO | null> {
    const { rows } = await pool.query<UsuarioRow>(
        `UPDATE usuario
        SET nombre = COALESCE($1, nombre),
            email  = COALESCE($2, email)
        WHERE id = $3
        RETURNING id, nombre, email, rol`,
        [data.nombre ?? null, data.email ?? null, id],
    );
    return rows.length > 0 ? toDTO(rows[0]) : null;
}