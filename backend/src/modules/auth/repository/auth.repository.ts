import { pool } from '../../../config/db';
import type { Rol } from '../../../types/express';
import type { UsuarioResponseDTO } from '../dto/auth.dto';

type UsuarioRow = {
    id: number;
    nombre: string;
    email: string;
    rol: Rol;
};

type UsuarioConHashRow = UsuarioRow & {
    contrasena_hash: string;
};

export interface UsuarioConHash extends UsuarioResponseDTO {
    contrasenaHash: string;
}

const toDTO = (row: UsuarioRow): UsuarioResponseDTO => ({
    id: row.id,
    nombre: row.nombre,
    email: row.email,
    rol: row.rol,
});

export async function buscarPorEmail(email: string): Promise<UsuarioConHash | null> {
    const { rows } = await pool.query<UsuarioConHashRow>(
        `SELECT id, nombre, email, rol, "contraseña" AS contrasena_hash
        FROM usuario
        WHERE email = $1`,
        [email],
    );
    if (rows.length === 0) return null;

    const row = rows[0];
    return { ...toDTO(row), contrasenaHash: row.contrasena_hash };
}

export async function crear(data: {
    nombre: string;
    email: string;
    contrasenaHash: string;
    rol: Rol;
}): Promise<UsuarioResponseDTO> {
    const { rows } = await pool.query<UsuarioRow>(
        `INSERT INTO usuario (nombre, email, "contraseña", rol)
        VALUES ($1, $2, $3, $4)
        RETURNING id, nombre, email, rol`,
        [data.nombre, data.email, data.contrasenaHash, data.rol],
    );
    return toDTO(rows[0]);
}

export async function buscarPorId(id: number): Promise<UsuarioResponseDTO | null> {
    const { rows } = await pool.query<UsuarioRow>(
        `SELECT id, nombre, email, rol
        FROM usuario
        WHERE id = $1`,
        [id],
    );
    return rows.length > 0 ? toDTO(rows[0]) : null;
}