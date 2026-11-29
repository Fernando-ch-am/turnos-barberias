import type { Pool, PoolClient } from 'pg';
import { pool } from '../../../config/db';
import type { CrearHorarioDTO, HorarioResponseDTO } from '../dto/horarios.dto';

type Db = Pool | PoolClient;

type HorarioRow = {
    id: number;
    peluqueria_id: number;
    dia: number;
    horario_inicio: string;
    horario_fin: string;
};

const COLUMNAS = `id, peluqueria_id, dia,
        to_char(horario_inicio, 'HH24:MI') AS horario_inicio,
        to_char(horario_fin, 'HH24:MI') AS horario_fin`;

const toDTO = (row: HorarioRow): HorarioResponseDTO => ({
    id: row.id,
    peluqueriaId: row.peluqueria_id,
    dia: row.dia,
    horarioInicio: row.horario_inicio,
    horarioFin: row.horario_fin,
});

export async function bloquearDia(
    client: PoolClient,
    peluqueriaId: number,
    dia: number,
): Promise<void> {
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [
    `horarios:${peluqueriaId}:${dia}`,
    ]);
}

export async function haySuperposicion(
    db: Db,
    franja: { peluqueriaId: number; dia: number; horarioInicio: string; horarioFin: string },
    excluirId: number | null = null,
): Promise<boolean> {
    const { rows } = await db.query(
        `SELECT 1
        FROM horario
        WHERE peluqueria_id = $1 AND dia = $2
            AND horario_inicio < $4::time AND horario_fin > $3::time
            AND ($5::int IS NULL OR id <> $5)
        LIMIT 1`,
        [franja.peluqueriaId, franja.dia, franja.horarioInicio, franja.horarioFin, excluirId],
    );
    return rows.length > 0;
}

export async function crear(
    client: PoolClient,
    data: CrearHorarioDTO,
    ): Promise<HorarioResponseDTO> {
    const { rows } = await client.query<HorarioRow>(
        `INSERT INTO horario (peluqueria_id, dia, horario_inicio, horario_fin)
        VALUES ($1, $2, $3, $4)
        RETURNING ${COLUMNAS}`,
        [data.peluqueriaId, data.dia, data.horarioInicio, data.horarioFin],
    );
    return toDTO(rows[0]);
}

export async function buscarPorId(id: number, db: Db = pool): Promise<HorarioResponseDTO | null> {
    const { rows } = await db.query<HorarioRow>(
        `SELECT ${COLUMNAS}
        FROM horario
        WHERE id = $1`,
        [id],
    );
    return rows[0] ? toDTO(rows[0]) : null;
}

export async function listarPorPeluqueria(peluqueriaId: number): Promise<HorarioResponseDTO[]> {
    const { rows } = await pool.query<HorarioRow>(
        `SELECT ${COLUMNAS}
        FROM horario
        WHERE peluqueria_id = $1
            AND horario_inicio IS NOT NULL AND horario_fin IS NOT NULL
        ORDER BY dia, horario_inicio`,
        [peluqueriaId],
    );
    return rows.map(toDTO);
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

export async function actualizar(
    client: PoolClient,
    id: number,
    franja: { dia: number; horarioInicio: string; horarioFin: string },
    ): Promise<HorarioResponseDTO | null> {
    const { rows } = await client.query<HorarioRow>(
        `UPDATE horario
        SET dia = $1, horario_inicio = $2, horario_fin = $3
        WHERE id = $4
        RETURNING ${COLUMNAS}`,
        [franja.dia, franja.horarioInicio, franja.horarioFin, id],
    );
    return rows[0] ? toDTO(rows[0]) : null;
}

export async function borrar(id: number): Promise<void> {
    await pool.query(`DELETE FROM horario WHERE id = $1`, [id]);
}