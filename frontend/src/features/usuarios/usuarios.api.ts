import { apiFetch } from '@/lib/api';
import type { EditarPerfilInput, Perfil } from './usuarios.types';

const conToken = (token: string) => ({ Authorization: `Bearer ${token}` });

export function obtenerPerfil(token: string) {
    return apiFetch<Perfil>('/usuarios/me', { headers: conToken(token) });
}

export function editarPerfil(token: string, datos: EditarPerfilInput) {
    return apiFetch<Perfil>('/usuarios/me', {
        method: 'PATCH',
        body: JSON.stringify(datos),
        headers: conToken(token),
    });
}