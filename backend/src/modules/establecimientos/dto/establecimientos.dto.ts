import { z } from 'zod';

// nombre_p sigue en VARCHAR(45) (la migración no lo toca).
// descripcion y direccion pasan a 255 con la migración 004.
export const NOMBRE_MAX = 45;
export const DESCRIPCION_MAX = 255;
export const DIRECCION_MAX = 255;
export const TELEFONO_MAX = 30;

const nombre = z.string().trim().min(1).max(NOMBRE_MAX);
const descripcion = z.string().trim().min(1).max(DESCRIPCION_MAX);
const direccion = z.string().trim().min(1).max(DIRECCION_MAX);
const telefono = z
    .string()
    .trim()
    .min(6)
    .max(TELEFONO_MAX)
    .regex(/^[0-9+()\-\s]+$/, 'El teléfono solo puede tener números, espacios y + - ( )');

export const crearEstablecimientoSchema = z.object({
    nombre,
    descripcion,
    telefono,
    direccion,
});

export type CrearEstablecimientoDTO = z.infer<typeof crearEstablecimientoSchema>;

export const editarEstablecimientoSchema = z
    .object({
        nombre: nombre.optional(),
        descripcion: descripcion.optional(),
        telefono: telefono.optional(),
        direccion: direccion.optional(),
    })
    .refine((datos) => Object.values(datos).some((valor) => valor !== undefined), {
        message: 'Enviá al menos un campo para modificar',
    });

export type EditarEstablecimientoDTO = z.infer<typeof editarEstablecimientoSchema>;

export const cambiarActivoSchema = z.object({
    activo: z.boolean(),
});

export type CambiarActivoDTO = z.infer<typeof cambiarActivoSchema>;

export const idParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export interface EstablecimientoResponseDTO {
    id: number;
    nombre: string;
    descripcion: string;
    telefono: string;
    direccion: string;
    activo: boolean;
}