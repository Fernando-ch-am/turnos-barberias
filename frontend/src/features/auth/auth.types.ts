import type { Rol } from '@/lib/session';

export interface UsuarioApi {
    id: number;
    nombre: string;
    email: string;
    rol: Rol;
}

export interface AuthRespuesta {
    token: string;
    usuario: UsuarioApi;
}

export interface RegistroInput {
    nombre: string;
    email: string;
    contrasena: string;
    rol: Rol;
}

export interface LoginInput {
    email: string;
    contrasena: string;
}

export const CONTRASENA_MIN = 8;