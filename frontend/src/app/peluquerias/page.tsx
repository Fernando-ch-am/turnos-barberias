'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ApiError } from '@/lib/api';
import { listarEstablecimientos } from '@/features/establecimientos/establecimientos.api';
import type { Establecimiento } from '@/features/establecimientos/establecimientos.types';

export default function PeluqueriasPage() {
    // null = cargando
    const [establecimientos, setEstablecimientos] = useState<Establecimiento[] | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        listarEstablecimientos()
            .then(setEstablecimientos)
            .catch((e) =>
                setError(e instanceof ApiError ? e.message : 'No se pudieron cargar las barberías'),
            );
    }, []);

    return (
        <main className="contenedor">
            <h1 className="titulo-pagina">Barberías</h1>

            {error && <div className="aviso aviso--error">{error}</div>}

            {!error && establecimientos === null && <p className="aviso aviso--info">Cargando…</p>}

            {establecimientos?.length === 0 && (
                <p className="aviso aviso--info">Todavía no hay barberías registradas.</p>
            )}

            <div className="rejilla">
            {establecimientos?.map((e) => (
                <article key={e.id} className="tarjeta">
                    <h2 className="tarjeta__titulo">{e.nombre}</h2>
                    <p>{e.descripcion}</p>
                    <p className="tarjeta__meta">
                        {e.direccion} · Tel. {e.telefono}
                    </p>
                    <div className="tarjeta__acciones">
                        <Link href={`/peluquerias/${e.id}/servicios`} className="boton">
                            Ver servicios y reservar
                        </Link>
                        <Link href={`/peluquerias/${e.id}/resenas`}>Ver reseñas</Link>
                    </div>
                </article>
            ))}
            </div>
        </main>
    );
}