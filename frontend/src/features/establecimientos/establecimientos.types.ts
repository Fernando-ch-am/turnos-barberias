export const NOMBRE_MAX = 45;
export const DESCRIPCION_MAX = 255;
export const DIRECCION_MAX = 255;
export const TELEFONO_MAX = 30;

export interface Establecimiento {
    id: number;
    nombre: string;
    descripcion: string;
    telefono: string;
    direccion: string;
    activo: boolean;
}

export interface CrearEstablecimientoInput {
    nombre: string;
    descripcion: string;
    telefono: string;
    direccion: string;
}

export type EditarEstablecimientoInput = Partial<CrearEstablecimientoInput>;