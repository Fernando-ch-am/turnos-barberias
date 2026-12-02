export const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export interface Horario {
  id: number;
  peluqueriaId: number;
  dia: number;
  horarioInicio: string;
  horarioFin: string;
}

export interface CrearHorarioInput {
  peluqueriaId: number;
  dia: number;
  horarioInicio: string;
  horarioFin: string;
}

export type EditarHorarioInput = Partial<Omit<CrearHorarioInput, 'peluqueriaId'>>;
