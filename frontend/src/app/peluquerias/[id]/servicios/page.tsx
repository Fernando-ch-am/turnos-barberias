'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/lib/api';
import { listarServiciosDePeluqueria } from '@/features/servicios/servicios.api';
import type { Servicio } from '@/features/servicios/servicios.types';
import { formatearPrecio } from '@/features/turnos/fechas';

export default function ServiciosPeluqueriaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const peluqueriaId = Number(id);

  const [servicios, setServicios] = useState<Servicio[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!Number.isInteger(peluqueriaId) || peluqueriaId <= 0) {
      setError('Peluquería inválida');
      return;
    }
    listarServiciosDePeluqueria(peluqueriaId)
      .then(setServicios)
      .catch((e: unknown) =>
        setError(e instanceof ApiError ? e.message : 'No se pudieron cargar los servicios'),
      );
  }, [peluqueriaId]);

  return (
    <main className="contenedor">
      <h1 className="titulo-pagina">Servicios</h1>

      {error && <div className="aviso aviso--error">{error}</div>}
      {!servicios && !error && <p className="aviso aviso--info">Cargando…</p>}
      {servicios && servicios.length === 0 && (
        <div className="vacio">Esta barbería todavía no cargó servicios.</div>
      )}

      {servicios?.map((s) => (
        <article key={s.id} className="tarjeta">
          <div className="tarjeta__fila">
            <div className="tarjeta__titulo">{s.nombre}</div>
            <span className="precio">{formatearPrecio(s.precio)}</span>
          </div>
          {s.descripcion && <p style={{ margin: '0.5rem 0 0' }}>{s.descripcion}</p>}
          <div className="tarjeta__meta">{s.duracion} min</div>
          <div className="tarjeta__acciones">
            <Link
              href={`/reservar?peluqueriaId=${peluqueriaId}&servicioId=${s.id}`}
              className="boton boton--chico"
            >
              Reservar
            </Link>
          </div>
        </article>
      ))}
    </main>
  );
}