import { z } from 'zod';

export const editarPerfilSchema = z
    .object({
        nombre: z.string().trim().min(1).max(45).optional(),
        email: z.string().trim().toLowerCase().email().max(45).optional(),
    })
    .refine((datos) => datos.nombre !== undefined || datos.email !== undefined, {
        message: 'Enviá al menos un campo para modificar',
    });

export type EditarPerfilDTO = z.infer<typeof editarPerfilSchema>;