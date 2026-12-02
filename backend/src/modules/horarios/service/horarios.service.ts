import { withTransaction } from '../../../config/db';
import { AppError } from '../../../shared/errors/AppError';
import { horaAMinutos } from '../../../shared/utils/fechas';
import type {CrearHorarioDTO,EditarHorarioDTO,HorarioResponseDTO,} from '../dto/horarios.dto';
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

export async function editarHorario(
    usuarioId: number,
    id: number,
    data: EditarHorarioDTO,
): Promise<HorarioResponseDTO> {
    const existente = await horariosRepo.buscarPorId(id);
    if (!existente) throw AppError.notFound('El horario no existe');

    await verificarDuenoDePeluqueria(existente.peluqueriaId, usuarioId);

    return withTransaction(async (client) => {
    await horariosRepo.bloquearDia(client, existente.peluqueriaId, data.dia ?? existente.dia);

    const actual = await horariosRepo.buscarPorId(id, client);
    if (!actual) throw AppError.notFound('El horario no existe');

    const franja = {
        dia: data.dia ?? actual.dia,
        horarioInicio: data.horarioInicio ?? actual.horarioInicio,
        horarioFin: data.horarioFin ?? actual.horarioFin,
    };

    if (horaAMinutos(franja.horarioInicio) >= horaAMinutos(franja.horarioFin)) {
        throw AppError.badRequest('La hora de inicio tiene que ser anterior a la de fin');
    }

    const seSuperpone = await horariosRepo.haySuperposicion(
        client,
        { peluqueriaId: actual.peluqueriaId, ...franja },
        id,
        );
            if (seSuperpone) {
        throw AppError.conflict('La franja se superpone con otra ya cargada para ese día');
        }

        const actualizado = await horariosRepo.actualizar(client, id, franja);
        if (!actualizado) throw AppError.notFound('El horario no existe');

        return actualizado;
    });
}

export async function borrarHorario(usuarioId: number, id: number): Promise<void> {
    const existente = await horariosRepo.buscarPorId(id);
    if (!existente) throw AppError.notFound('El horario no existe');

    await verificarDuenoDePeluqueria(existente.peluqueriaId, usuarioId);

    await horariosRepo.borrar(id);
}