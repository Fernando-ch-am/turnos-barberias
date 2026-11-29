'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { useSesion } from '@/lib/session';
import {
    desactivarServicio,
    listarServiciosDePeluqueria,
} from '@/features/servicios/servicios.api';
import type { Servicio } from '@/features/servicios/servicios.types';
import { formatearPrecio } from '@/features/turnos/fechas';

function MisServicios() {
    const params = useSearchParams();
    const { cargando, sesion } = useSesion();

    const peluqueriaId = Number(params.get('peluqueriaId'));
    const idValido = Number.isInteger(peluqueriaId) && peluqueriaId > 0;
    const token = sesion?.token;

    const [servicios, setServicios] = useState<Servicio[]>([]);
    const [error, setError] = useState<string | null>(null);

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

    async function desactivar(id: number) {
        if (!token) return;
        if (!window.confirm('¿Desactivar este servicio? Los clientes dejarán de verlo.')) return;

        setError(null);
        try {
        await desactivarServicio(token, id);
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