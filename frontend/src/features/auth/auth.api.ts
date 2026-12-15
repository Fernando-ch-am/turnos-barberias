import { apiFetch } from '@/lib/api';
import type { AuthRespuesta, LoginInput, RegistroInput } from './auth.types';

export function registrar(datos: RegistroInput) {
    return apiFetch<AuthRespuesta>('/auth/registro', {
        method: 'POST',
        body: JSON.stringify(datos),
    });
}

export function iniciarSesion(datos: LoginInput) {
    return apiFetch<AuthRespuesta>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(datos),
    });
}