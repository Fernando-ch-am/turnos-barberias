import { apiFetch } from '@/lib/api';
import type { CrearHorarioInput, EditarHorarioInput, Horario } from './horarios.types';

const conToken = (token: string) => ({ Authorization: `Bearer ${token}` });

export function listarHorariosDePeluqueria(peluqueriaId: number) {
  return apiFetch<Horario[]>(`/horarios/peluqueria/${peluqueriaId}`);
}

export function crearHorario(token: string, datos: CrearHorarioInput) {
  return apiFetch<Horario>('/horarios', {
    method: 'POST',
    body: JSON.stringify(datos),
    headers: conToken(token),
  });
}

export function editarHorario(token: string, id: number, datos: EditarHorarioInput) {
  return apiFetch<Horario>(`/horarios/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(datos),
    headers: conToken(token),
  });
}

export function borrarHorario(token: string, id: number) {
  return apiFetch<void>(`/horarios/${id}`, {
    method: 'DELETE',
    headers: conToken(token),
  });
}
