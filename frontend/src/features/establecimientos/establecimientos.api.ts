import { apiFetch } from '@/lib/api';
import type {
    CrearEstablecimientoInput,
    EditarEstablecimientoInput,
    Establecimiento,
} from './establecimientos.types';

const conToken = (token: string) => ({ Authorization: `Bearer ${token}` });

// Públicas
export function listarEstablecimientos() {
    return apiFetch<Establecimiento[]>('/establecimientos');
}

export function obtenerEstablecimiento(id: number) {
    return apiFetch<Establecimiento>(`/establecimientos/${id}`);
}

// Solo profesional
export function obtenerMiEstablecimiento(token: string) {
    return apiFetch<Establecimiento>('/establecimientos/mio', { headers: conToken(token) });
}

export function crearEstablecimiento(token: string, datos: CrearEstablecimientoInput) {
    return apiFetch<Establecimiento>('/establecimientos', {
        method: 'POST',
        body: JSON.stringify(datos),
        headers: conToken(token),
    });
}

export function editarEstablecimiento(
    token: string,
    id: number,
    datos: EditarEstablecimientoInput,
) {
    return apiFetch<Establecimiento>(`/establecimientos/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(datos),
        headers: conToken(token),
    });
}

export function cambiarActivoEstablecimiento(token: string, id: number, activo: boolean) {
    return apiFetch<Establecimiento>(`/establecimientos/${id}/activo`, {
        method: 'PATCH',
        body: JSON.stringify({ activo }),
        headers: conToken(token),
    });
}