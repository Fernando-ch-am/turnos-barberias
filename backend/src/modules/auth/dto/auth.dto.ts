import { z } from 'zod';
import type { Rol } from '../../../types/express';

export const registroSchema = z.object({
    nombre: z.string().trim().min(1).max(45),
    email: z.string().trim().toLowerCase().email().max(45),
    contrasena: z.string().min(8).max(72),
    rol: z.enum(['cliente', 'profesional']),
});

export type RegistroDTO = z.infer<typeof registroSchema>;

export const loginSchema = z.object({
    email: z.string().trim().toLowerCase().email(),
    contrasena: z.string().min(1),
});

export type LoginDTO = z.infer<typeof loginSchema>;

export interface UsuarioResponseDTO {
    id: number;
    nombre: string;
    email: string;
    rol: Rol;
}

export interface AuthResponseDTO {
    token: string;
    usuario: UsuarioResponseDTO;
}