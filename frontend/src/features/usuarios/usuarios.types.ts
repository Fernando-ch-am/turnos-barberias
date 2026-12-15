import type { Rol } from '@/lib/session';

export interface Perfil {
    id: number;
    nombre: string;
    email: string;
    rol: Rol;
}

export interface EditarPerfilInput {
    nombre?: string;
    email?: string;
}