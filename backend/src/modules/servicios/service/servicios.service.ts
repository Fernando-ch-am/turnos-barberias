import { AppError } from '../../../shared/errors/AppError';
import type {CrearServicioDTO,EditarServicioDTO,ServicioResponseDTO,} from '../dto/servicios.dto';
import * as serviciosRepo from '../repository/servicios.repository';

async function verificarDuenoDePeluqueria(peluqueriaId: number, usuarioId: number): Promise<void> {
    const peluqueria = await serviciosRepo.buscarDuenoDePeluqueria(peluqueriaId);

    if (!peluqueria) throw AppError.notFound('La peluquería no existe');
    if (peluqueria.usuarioId !== usuarioId) {
        throw AppError.forbidden('Solo podés gestionar los servicios de tu peluquería');
    }
}

export async function crearServicio(
    usuarioId: number,
    data: CrearServicioDTO,
    ): Promise<ServicioResponseDTO> {
    await verificarDuenoDePeluqueria(data.peluqueriaId, usuarioId);
    return serviciosRepo.crear(data);
}

export async function listarServiciosDePeluqueria(
    peluqueriaId: number,
): Promise<ServicioResponseDTO[]> {
    const peluqueria = await serviciosRepo.buscarDuenoDePeluqueria(peluqueriaId);
    if (!peluqueria) throw AppError.notFound('La peluquería no existe');

    return serviciosRepo.listarActivosPorPeluqueria(peluqueriaId);
}

export async function obtenerServicio(id: number): Promise<ServicioResponseDTO> {
    const servicio = await serviciosRepo.buscarPorId(id);
    if (!servicio || !servicio.activo) throw AppError.notFound('El servicio no existe');

    return servicio;
}

export async function editarServicio(
    usuarioId: number,
    id: number,
    data: EditarServicioDTO,
): Promise<ServicioResponseDTO> {
    const existente = await serviciosRepo.buscarPorId(id);
    if (!existente) throw AppError.notFound('El servicio no existe');

    await verificarDuenoDePeluqueria(existente.peluqueriaId, usuarioId);

    const actualizado = await serviciosRepo.actualizar(id, data);
    if (!actualizado) throw AppError.notFound('El servicio no existe');

    return actualizado;
}

export async function desactivarServicio(usuarioId: number, id: number): Promise<void> {
    const existente = await serviciosRepo.buscarPorId(id);
    if (!existente) throw AppError.notFound('El servicio no existe');

    await verificarDuenoDePeluqueria(existente.peluqueriaId, usuarioId);

    await serviciosRepo.desactivar(id);
}