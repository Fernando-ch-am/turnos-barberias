import { withTransaction } from '../../../config/db';
import { AppError } from '../../../shared/errors/AppError';
import type { CrearHorarioDTO, HorarioResponseDTO } from '../dto/horarios.dto';
import * as horariosRepo from '../repository/horarios.repository';

async function verificarDuenoDePeluqueria(peluqueriaId: number, usuarioId: number): Promise<void> {
    const peluqueria = await horariosRepo.buscarDuenoDePeluqueria(peluqueriaId);

    if (!peluqueria) throw AppError.notFound('La peluquería no existe');
    if (peluqueria.usuarioId !== usuarioId) {
    throw AppError.forbidden('Solo podés gestionar los horarios de tu peluquería');
    }
}

export async function crearHorario(
    usuarioId: number,
    data: CrearHorarioDTO,
): Promise<HorarioResponseDTO> {
    await verificarDuenoDePeluqueria(data.peluqueriaId, usuarioId);

    return withTransaction(async (client) => {
    await horariosRepo.bloquearDia(client, data.peluqueriaId, data.dia);

    if (await horariosRepo.haySuperposicion(client, data)) {
        throw AppError.conflict('La franja se superpone con otra ya cargada para ese día');
    }

    return horariosRepo.crear(client, data);
    });
}

export async function listarHorariosDePeluqueria(
    peluqueriaId: number,
): Promise<HorarioResponseDTO[]> {
    const peluqueria = await horariosRepo.buscarDuenoDePeluqueria(peluqueriaId);
    if (!peluqueria) throw AppError.notFound('La peluquería no existe');

    return horariosRepo.listarPorPeluqueria(peluqueriaId);
}