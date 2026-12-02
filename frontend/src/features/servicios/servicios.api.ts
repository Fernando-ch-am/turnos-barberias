import { apiFetch } from '@/lib/api';
import type { CrearServicioInput, EditarServicioInput, Servicio } from './servicios.types';

const conToken = (token: string) => ({ Authorization: `Bearer ${token}` });

export function listarServiciosDePeluqueria(peluqueriaId: number) {
    return apiFetch<Servicio[]>(`/servicios/peluqueria/${peluqueriaId}`);
}

export function crearServicio(token: string, datos: CrearServicioInput) {
    return apiFetch<Servicio>('/servicios', {
        method: 'POST',
        body: JSON.stringify(datos),
        headers: conToken(token),
    });
}

export function editarServicio(token: string, id: number, datos: EditarServicioInput) {
    return apiFetch<Servicio>(`/servicios/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(datos),
        headers: conToken(token),
    });
}

export function desactivarServicio(token: string, id: number) {
    return apiFetch<void>(`/servicios/${id}`, {
        method: 'DELETE',
        headers: conToken(token),
    });
}