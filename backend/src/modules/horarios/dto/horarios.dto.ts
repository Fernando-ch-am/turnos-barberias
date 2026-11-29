import { z } from 'zod';
import { horaAMinutos } from '../../../shared/utils/fechas';

const horaSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Formato esperado: HH:MM');

const horarioBaseSchema = z.object({
    peluqueriaId: z.number().int().positive(),
    dia: z.number().int().min(1).max(7),
    horarioInicio: horaSchema,
    horarioFin: horaSchema,
});

export const crearHorarioSchema = horarioBaseSchema.refine(
    (h) => horaAMinutos(h.horarioInicio) < horaAMinutos(h.horarioFin),
    { message: 'La hora de inicio tiene que ser anterior a la de fin', path: ['horarioFin'] },
);

export type CrearHorarioDTO = z.infer<typeof crearHorarioSchema>;

export interface HorarioResponseDTO {
    id: number;
    peluqueriaId: number;
    dia: number;
    horarioInicio: string;
    horarioFin: string;
}

export const peluqueriaIdParamSchema = z.object({
    peluqueriaId: z.coerce.number().int().positive(),
});
export const idParamSchema = z.object({
    id: z.coerce.number().int().positive(),
});

export const editarHorarioSchema = horarioBaseSchema
    .omit({ peluqueriaId: true })
    .partial()
    .refine((datos) => Object.keys(datos).length > 0, {
        message: 'Tenés que enviar al menos un campo para editar',
    });

export type EditarHorarioDTO = z.infer<typeof editarHorarioSchema>;