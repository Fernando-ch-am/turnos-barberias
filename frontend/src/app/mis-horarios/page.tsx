'use client';

import { Suspense, useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { useSesion } from '@/lib/session';
import {
  borrarHorario,
  crearHorario,
  editarHorario,
  listarHorariosDePeluqueria,
} from '@/features/horarios/horarios.api';
import { DIAS, type Horario } from '@/features/horarios/horarios.types';

function MisHorarios() {
  const params = useSearchParams();
  const { cargando, sesion } = useSesion();

  const peluqueriaId = Number(params.get('peluqueriaId'));
  const idValido = Number.isInteger(peluqueriaId) && peluqueriaId > 0;
  const token = sesion?.token;

  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [editando, setEditando] = useState<Horario | null>(null);
  const [dia, setDia] = useState(1);
  const [inicio, setInicio] = useState('');
  const [fin, setFin] = useState('');
  const [enviando, setEnviando] = useState(false);

  const recargar = useCallback(async () => {
    if (!idValido) return;
    try {
      setHorarios(await listarHorariosDePeluqueria(peluqueriaId));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudieron cargar los horarios');
    }
  }, [idValido, peluqueriaId]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  function limpiarFormulario() {
    setEditando(null);
    setDia(1);
    setInicio('');
    setFin('');
  }

  function empezarEdicion(h: Horario) {
    setEditando(h);
    setDia(h.dia);
    setInicio(h.horarioInicio);
    setFin(h.horarioFin);
    setError(null);
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault();
    if (!token) return;

    if (!inicio || !fin) {
      setError('Completá la hora de inicio y la de fin');
      return;
    }
    if (inicio >= fin) {
      setError('La hora de inicio tiene que ser anterior a la de fin');
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      if (editando) {
        await editarHorario(token, editando.id, { dia, horarioInicio: inicio, horarioFin: fin });
      } else {
        await crearHorario(token, { peluqueriaId, dia, horarioInicio: inicio, horarioFin: fin });
      }
      limpiarFormulario();
      await recargar();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo guardar la franja');
    } finally {
      setEnviando(false);
    }
  }

  async function borrar(id: number) {
    if (!token) return;
    if (!window.confirm('¿Borrar esta franja horaria?')) return;

    setError(null);
    try {
      await borrarHorario(token, id);
      if (editando?.id === id) limpiarFormulario();
      await recargar();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo borrar la franja');
    }
  }

  if (cargando) return <p className="aviso aviso--info">Cargando…</p>;
  if (!sesion) {
    return <p className="aviso aviso--info">Iniciá sesión para gestionar tus horarios.</p>;
  }
  if (sesion.usuario.rol !== 'profesional') {
    return <p className="aviso aviso--info">Esta pantalla es para profesionales.</p>;
  }
  if (!idValido) {
    return <p className="aviso aviso--error">Falta indicar la peluquería (?peluqueriaId=1).</p>;
  }

  return (
    <>
      <h1 className="titulo-pagina">Mis horarios</h1>

      {error && <div className="aviso aviso--error">{error}</div>}

      <form onSubmit={guardar} className="tarjeta">
        <h2 className="tarjeta__titulo">{editando ? 'Editar franja' : 'Nueva franja'}</h2>

        <label className="campo">
          <span className="campo__label">Día</span>
          <select
            className="campo__input"
            value={dia}
            onChange={(e) => setDia(Number(e.target.value))}
          >
            {DIAS.map((nombre, i) => (
              <option key={nombre} value={i + 1}>
                {nombre}
              </option>
            ))}
          </select>
        </label>

        <label className="campo">
          <span className="campo__label">Desde</span>
          <input
            className="campo__input"
            type="time"
            value={inicio}
            onChange={(e) => setInicio(e.target.value)}
          />
        </label>

        <label className="campo">
          <span className="campo__label">Hasta</span>
          <input
            className="campo__input"
            type="time"
            value={fin}
            onChange={(e) => setFin(e.target.value)}
          />
        </label>

        <button type="submit" className="boton boton--ancho" disabled={enviando}>
          {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Agregar franja'}
        </button>
        {editando && (
          <button
            type="button"
            className="boton boton--secundario boton--ancho"
            onClick={limpiarFormulario}
          >
            Cancelar edición
          </button>
        )}
      </form>

      {DIAS.map((nombre, i) => {
        const franjas = horarios.filter((h) => h.dia === i + 1);
        return (
          <article key={nombre} className="tarjeta">
            <div className="tarjeta__titulo">{nombre}</div>
            {franjas.length === 0 && <div className="tarjeta__meta">Cerrado</div>}
            {franjas.map((h) => (
              <div key={h.id} className="tarjeta__fila">
                <span>
                  {h.horarioInicio} a {h.horarioFin}
                </span>
                <div className="tarjeta__acciones">
                  <button
                    type="button"
                    className="boton boton--secundario boton--chico"
                    onClick={() => empezarEdicion(h)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="boton boton--peligro boton--chico"
                    onClick={() => borrar(h.id)}
                  >
                    Borrar
                  </button>
                </div>
              </div>
            ))}
          </article>
        );
      })}
    </>
  );
}

export default function MisHorariosPage() {
  return (
    <main className="contenedor">
      <Suspense fallback={<p className="aviso aviso--info">Cargando…</p>}>
        <MisHorarios />
      </Suspense>
    </main>
  );
}
