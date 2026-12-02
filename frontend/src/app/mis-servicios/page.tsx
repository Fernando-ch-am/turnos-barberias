'use client';

import { Suspense, useCallback, useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { useSesion } from '@/lib/session';
import {
  crearServicio,
  desactivarServicio,
  editarServicio,
  listarServiciosDePeluqueria,
} from '@/features/servicios/servicios.api';
import { DESCRIPCION_MAX, type Servicio } from '@/features/servicios/servicios.types';
import { formatearPrecio } from '@/features/turnos/fechas';

function MisServicios() {
  const params = useSearchParams();
  const { cargando, sesion } = useSesion();

  const peluqueriaId = Number(params.get('peluqueriaId'));
  const idValido = Number.isInteger(peluqueriaId) && peluqueriaId > 0;
  const token = sesion?.token;

  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [editando, setEditando] = useState<Servicio | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [precio, setPrecio] = useState('');
  const [duracion, setDuracion] = useState('');
  const [enviando, setEnviando] = useState(false);

  const recargar = useCallback(async () => {
    if (!idValido) return;
    try {
      setServicios(await listarServiciosDePeluqueria(peluqueriaId));
      setError(null);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudieron cargar los servicios');
    }
  }, [idValido, peluqueriaId]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  function limpiarFormulario() {
    setEditando(null);
    setNombre('');
    setDescripcion('');
    setPrecio('');
    setDuracion('');
  }

  function empezarEdicion(s: Servicio) {
    setEditando(s);
    setNombre(s.nombre);
    setDescripcion(s.descripcion ?? '');
    setPrecio(String(s.precio));
    setDuracion(String(s.duracion));
    setError(null);
  }

  async function guardar(evento: FormEvent) {
    evento.preventDefault();
    if (!token) return;

    const precioNum = Number(precio);
    const duracionNum = Number(duracion);

    if (!nombre.trim()) {
      setError('El nombre es obligatorio');
      return;
    }
    if (!(precioNum > 0)) {
      setError('El precio tiene que ser mayor a 0');
      return;
    }
    if (!Number.isInteger(duracionNum) || duracionNum <= 0) {
      setError('La duración tiene que ser un número entero de minutos');
      return;
    }

    setEnviando(true);
    setError(null);
    try {
      if (editando) {
        await editarServicio(token, editando.id, {
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          precio: precioNum,
          duracion: duracionNum,
        });
      } else {
        await crearServicio(token, {
          peluqueriaId,
          nombre: nombre.trim(),
          descripcion: descripcion.trim() || undefined,
          precio: precioNum,
          duracion: duracionNum,
        });
      }
      limpiarFormulario();
      await recargar();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo guardar el servicio');
    } finally {
      setEnviando(false);
    }
  }

  async function desactivar(id: number) {
    if (!token) return;
    if (!window.confirm('¿Desactivar este servicio? Los clientes dejarán de verlo.')) return;

    setError(null);
    try {
      await desactivarServicio(token, id);
      if (editando?.id === id) limpiarFormulario();
      await recargar();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo desactivar el servicio');
    }
  }

  if (cargando) return <p className="aviso aviso--info">Cargando…</p>;
  if (!sesion) {
    return <p className="aviso aviso--info">Iniciá sesión para gestionar tus servicios.</p>;
  }
  if (sesion.usuario.rol !== 'profesional') {
    return <p className="aviso aviso--info">Esta pantalla es para profesionales.</p>;
  }
  if (!idValido) {
    return <p className="aviso aviso--error">Falta indicar la peluquería (?peluqueriaId=1).</p>;
  }

  return (
    <>
      <h1 className="titulo-pagina">Mis servicios</h1>

      {error && <div className="aviso aviso--error">{error}</div>}

      <form onSubmit={guardar} className="tarjeta">
        <h2 className="tarjeta__titulo">{editando ? 'Editar servicio' : 'Nuevo servicio'}</h2>

        <label className="campo">
          <span className="campo__label">Nombre</span>
          <input
            className="campo__input"
            value={nombre}
            maxLength={45}
            onChange={(e) => setNombre(e.target.value)}
          />
        </label>

        <label className="campo">
          <span className="campo__label">Descripción (opcional)</span>
          <input
            className="campo__input"
            value={descripcion}
            maxLength={DESCRIPCION_MAX}
            onChange={(e) => setDescripcion(e.target.value)}
          />
        </label>

        <label className="campo">
          <span className="campo__label">Precio (ARS)</span>
          <input
            className="campo__input"
            type="number"
            min="1"
            step="any"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
          />
        </label>

        <label className="campo">
          <span className="campo__label">Duración (minutos)</span>
          <input
            className="campo__input"
            type="number"
            min="1"
            step="1"
            value={duracion}
            onChange={(e) => setDuracion(e.target.value)}
          />
        </label>

        <button type="submit" className="boton boton--ancho" disabled={enviando}>
          {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Agregar servicio'}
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

      {servicios.length === 0 && !error && (
        <div className="vacio">Todavía no cargaste servicios.</div>
      )}

      {servicios.map((s) => (
        <article key={s.id} className="tarjeta">
          <div className="tarjeta__fila">
            <div className="tarjeta__titulo">{s.nombre}</div>
            <span className="precio">{formatearPrecio(s.precio)}</span>
          </div>
          {s.descripcion && <p style={{ margin: '0.5rem 0 0' }}>{s.descripcion}</p>}
          <div className="tarjeta__meta">{s.duracion} min</div>
          <div className="tarjeta__acciones">
            <button
              type="button"
              className="boton boton--secundario boton--chico"
              onClick={() => empezarEdicion(s)}
            >
              Editar
            </button>
            <button
              type="button"
              className="boton boton--peligro boton--chico"
              onClick={() => desactivar(s.id)}
            >
              Desactivar
            </button>
          </div>
        </article>
      ))}
    </>
  );
}

export default function MisServiciosPage() {
  return (
    <main className="contenedor">
      <Suspense fallback={<p className="aviso aviso--info">Cargando…</p>}>
        <MisServicios />
      </Suspense>
    </main>
  );
}
