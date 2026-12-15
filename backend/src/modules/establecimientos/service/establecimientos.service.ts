import { AppError } from '../../../shared/errors/AppError';
import type {
    CrearEstablecimientoDTO,
    EditarEstablecimientoDTO,
    EstablecimientoResponseDTO,
} from '../dto/establecimientos.dto';
import * as establecimientosRepo from '../repository/establecimientos.repository';

// Busca el establecimiento y verifica que pertenezca al usuario que lo quiere modificar.
async function obtenerDelDuenio(id: number, usuarioId: number) {
    const establecimiento = await establecimientosRepo.buscarPorId(id);
    if (!establecimiento) throw AppError.notFound('Establecimiento no encontrado');

    if (establecimiento.usuarioId !== usuarioId) {
        throw AppError.forbidden('Este establecimiento no es tuyo');
    }
    return establecimiento;
}

export async function crear(
    usuarioId: number,
    data: CrearEstablecimientoDTO,
): Promise<EstablecimientoResponseDTO> {
    const yaTiene = await establecimientosRepo.buscarPorUsuario(usuarioId);
    if (yaTiene) throw AppError.conflict('Ya tenés un establecimiento registrado');

    try {
        const { usuarioId: _duenio, ...establecimiento } = await establecimientosRepo.crear(
            usuarioId,
            data,
        );
        return establecimiento;
    } catch (error) {
        // 23505 = UNIQUE de Postgres: dos pedidos simultáneos del mismo profesional
        if ((error as { code?: string }).code === '23505') {
            throw AppError.conflict('Ya tenés un establecimiento registrado');
        }
        throw error;
    }
}

export async function editar(
    id: number,
    usuarioId: number,
    data: EditarEstablecimientoDTO,
): Promise<EstablecimientoResponseDTO> {
    await obtenerDelDuenio(id, usuarioId);

    const actualizado = await establecimientosRepo.actualizar(id, data);
    if (!actualizado) throw AppError.notFound('Establecimiento no encontrado');
    return actualizado;
}

export async function cambiarActivo(
    id: number,
    usuarioId: number,
    activo: boolean,
): Promise<EstablecimientoResponseDTO> {
    await obtenerDelDuenio(id, usuarioId);

    const actualizado = await establecimientosRepo.cambiarActivo(id, activo);
    if (!actualizado) throw AppError.notFound('Establecimiento no encontrado');
    return actualizado;
}

export async function listarPublicos(): Promise<EstablecimientoResponseDTO[]> {
    return establecimientosRepo.listarActivos();
}

export async function obtenerPublico(id: number): Promise<EstablecimientoResponseDTO> {
    const { usuarioId: _duenio, ...establecimiento } = await buscarOFallar(id);

    // Un establecimiento desactivado no se muestra al público
    if (!establecimiento.activo) throw AppError.notFound('Establecimiento no encontrado');
    return establecimiento;
}

export async function obtenerMio(usuarioId: number): Promise<EstablecimientoResponseDTO> {
    const mio = await establecimientosRepo.buscarPorUsuario(usuarioId);
    if (!mio) throw AppError.notFound('Todavía no registraste un establecimiento');

    const { usuarioId: _duenio, ...establecimiento } = mio;
    return establecimiento;
}

async function buscarOFallar(id: number) {
    const establecimiento = await establecimientosRepo.buscarPorId(id);
    if (!establecimiento) throw AppError.notFound('Establecimiento no encontrado');
    return establecimiento;
}