export const DESCRIPCION_MAX = 255;

export interface Servicio {
    id: number;
    nombre: string;
    descripcion: string | null;
    precio: number;
    duracion: number;
    activo: boolean;
    peluqueriaId: number;
}

export interface CrearServicioInput {
    peluqueriaId: number;
    nombre: string;
    descripcion?: string;
    precio: number;
    duracion: number;
}

export type EditarServicioInput = Partial<Omit<CrearServicioInput, 'peluqueriaId'>>;
