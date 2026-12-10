import { pool } from '../../../config/db';
import type {
    CrearEstablecimientoDTO,
    EditarEstablecimientoDTO,
    EstablecimientoResponseDTO,
} from '../dto/establecimientos.dto';

type EstablecimientoRow = {
    id: number;
    nombre: string;
    descripcion: string;
    telefono: string;
    direccion: string;
    activo: boolean;
    usuario_id: number | null;
};

export interface EstablecimientoConDuenio extends EstablecimientoResponseDTO {
    usuarioId: number | null;
}

// Columnas que se devuelven siempre. nombre_p se expone como "nombre".
const COLUMNAS = `id, nombre_p AS nombre, descripcion, telefono, direccion, activo, usuario_id`;

export const toDTO = (row: EstablecimientoRow): EstablecimientoResponseDTO => ({
    id: row.id,
    nombre: row.nombre,
    descripcion: row.descripcion,
    telefono: row.telefono,
    direccion: row.direccion,
    activo: row.activo,
});

const toConDuenio = (row: EstablecimientoRow): EstablecimientoConDuenio => ({
    ...toDTO(row),
    usuarioId: row.usuario_id,
});

export async function crear(
    usuarioId: number,
    data: CrearEstablecimientoDTO,
): Promise<EstablecimientoConDuenio> {
    const { rows } = await pool.query<EstablecimientoRow>(
        `INSERT INTO peluqueria (nombre_p, descripcion, telefono, direccion, usuario_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING ${COLUMNAS}`,
        [data.nombre, data.descripcion, data.telefono, data.direccion, usuarioId],
    );
    return toConDuenio(rows[0]);
}

export async function buscarPorId(id: number): Promise<EstablecimientoConDuenio | null> {
    const { rows } = await pool.query<EstablecimientoRow>(
        `SELECT ${COLUMNAS}
       FROM peluqueria
      WHERE id = $1`,
        [id],
    );
    return rows.length > 0 ? toConDuenio(rows[0]) : null;
}

export async function buscarPorUsuario(usuarioId: number): Promise<EstablecimientoConDuenio | null> {
    const { rows } = await pool.query<EstablecimientoRow>(
        `SELECT ${COLUMNAS}
       FROM peluqueria
      WHERE usuario_id = $1`,
        [usuarioId],
    );
    return rows.length > 0 ? toConDuenio(rows[0]) : null;
}

export async function listarActivos(): Promise<EstablecimientoResponseDTO[]> {
    const { rows } = await pool.query<EstablecimientoRow>(
        `SELECT ${COLUMNAS}
       FROM peluqueria
      WHERE activo = true
      ORDER BY nombre_p`,
    );
    return rows.map(toDTO);
}

export async function actualizar(
    id: number,
    data: EditarEstablecimientoDTO,
): Promise<EstablecimientoResponseDTO | null> {
    const { rows } = await pool.query<EstablecimientoRow>(
        `UPDATE peluqueria
        SET nombre_p    = COALESCE($1, nombre_p),
            descripcion = COALESCE($2, descripcion),
            telefono    = COALESCE($3, telefono),
            direccion   = COALESCE($4, direccion)
      WHERE id = $5
      RETURNING ${COLUMNAS}`,
        [data.nombre ?? null, data.descripcion ?? null, data.telefono ?? null, data.direccion ?? null, id],
    );
    return rows.length > 0 ? toDTO(rows[0]) : null;
}

export async function cambiarActivo(
    id: number,
    activo: boolean,
): Promise<EstablecimientoResponseDTO | null> {
    const { rows } = await pool.query<EstablecimientoRow>(
        `UPDATE peluqueria
        SET activo = $1
      WHERE id = $2
      RETURNING ${COLUMNAS}`,
        [activo, id],
    );
    return rows.length > 0 ? toDTO(rows[0]) : null;
}