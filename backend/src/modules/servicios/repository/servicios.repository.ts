import { pool } from '../../../config/db';
import type { CrearServicioDTO, EditarServicioDTO, ServicioResponseDTO } from '../dto/servicios.dto';

type ServicioRow = {
    id: number;
    nombre: string;
    descripcion: string | null;
    precio: number;
    duracion: number;
    activo: boolean;
    peluqueria_id: number;
};

const toDTO = (row: ServicioRow): ServicioResponseDTO => ({
    id: row.id,
    nombre: row.nombre,
    descripcion: row.descripcion,
    precio: row.precio,
    duracion: row.duracion,
    activo: row.activo,
    peluqueriaId: row.peluqueria_id,
});

export async function crear(data: CrearServicioDTO): Promise<ServicioResponseDTO> {
    const { rows } = await pool.query<ServicioRow>(
        `INSERT INTO servicio (nombre, descripcion, precio, duracion, activo, peluqueria_id)
        VALUES ($1, $2, $3, $4, true, $5)
        RETURNING id, nombre, descripcion, precio, duracion, activo, peluqueria_id`,
        [data.nombre, data.descripcion ?? null, data.precio, data.duracion, data.peluqueriaId],
    );
    return toDTO(rows[0]);
}

export async function buscarPorId(id: number): Promise<ServicioResponseDTO | null> {
    const { rows } = await pool.query<ServicioRow>(
        `SELECT id, nombre, descripcion, precio, duracion,
            (activo IS NOT FALSE) AS activo,
            peluqueria_id
        FROM servicio
        WHERE id = $1`,
        [id],
    );
    return rows[0] ? toDTO(rows[0]) : null;
}

export async function buscarDuenoDePeluqueria(
    peluqueriaId: number,
    ): Promise<{ usuarioId: number | null } | null> {
    const { rows } = await pool.query<{ usuario_id: number | null }>(
        `SELECT usuario_id
        FROM peluqueria
        WHERE id = $1`,
    [peluqueriaId],
    );
    return rows[0] ? { usuarioId: rows[0].usuario_id } : null;
}

export async function listarActivosPorPeluqueria(
    peluqueriaId: number,
): Promise<ServicioResponseDTO[]> {
    const { rows } = await pool.query<ServicioRow>(
    `SELECT id, nombre, descripcion, precio, duracion,
            (activo IS NOT FALSE) AS activo,
            peluqueria_id
        FROM servicio
        WHERE peluqueria_id = $1
            AND activo IS NOT FALSE
        ORDER BY nombre`,
    [peluqueriaId],
    );
    return rows.map(toDTO);
}

export async function actualizar(
    id: number,
    data: EditarServicioDTO,
    ): Promise<ServicioResponseDTO | null> {
    const { rows } = await pool.query<ServicioRow>(
        `UPDATE servicio
        SET nombre = COALESCE($1, nombre),
            descripcion = COALESCE($2, descripcion),
            precio = COALESCE($3, precio),
            duracion = COALESCE($4, duracion)
        WHERE id = $5
        RETURNING id, nombre, descripcion, precio, duracion,
                (activo IS NOT FALSE) AS activo, peluqueria_id`,
        [data.nombre ?? null, data.descripcion ?? null, data.precio ?? null, data.duracion ?? null, id],
    );
    return rows[0] ? toDTO(rows[0]) : null;
}

export async function desactivar(id: number): Promise<void> {
    await pool.query(`UPDATE servicio SET activo = false WHERE id = $1`, [id]);
}