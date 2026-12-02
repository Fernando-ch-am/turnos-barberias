import { z } from 'zod';

export const DESCRIPCION_MAX = 255;

export const crearServicioSchema = z.object({
    nombre: z.string().trim().min(1).max(45),
    descripcion: z.string().trim().max(DESCRIPCION_MAX).optional(),
    precio: z.number().positive(),
    duracion: z.number().int().positive(),
    peluqueriaId: z.number().int().positive(),
});

export type CrearServicioDTO = z.infer<typeof crearServicioSchema>;

export interface ServicioResponseDTO {
    id: number;
    nombre: string;
    descripcion: string | null;
    precio: number;
    duracion: number;
    activo: boolean;
    peluqueriaId: number;
}

export const peluqueriaIdParamSchema = z.object({
    peluqueriaId: z.coerce.number().int().positive(),
});

export const idParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export const editarServicioSchema = z
    .object({
        nombre: z.string().trim().min(1).max(45),
        descripcion: z.string().trim().max(DESCRIPCION_MAX),
        precio: z.number().positive(),
        duracion: z.number().int().positive(),
    })
    .partial()
    .refine((datos) => Object.keys(datos).length > 0, {
        message: 'Tenés que enviar al menos un campo para editar',
    });

export type EditarServicioDTO = z.infer<typeof editarServicioSchema>;
