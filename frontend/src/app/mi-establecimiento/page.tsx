'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ApiError } from '@/lib/api';
import { useSesion } from '@/lib/session';
import {
    cambiarActivoEstablecimiento,
    crearEstablecimiento,
    editarEstablecimiento,
    obtenerMiEstablecimiento,
} from '@/features/establecimientos/establecimientos.api';
import {
    DESCRIPCION_MAX,
    DIRECCION_MAX,
    NOMBRE_MAX,
    TELEFONO_MAX,
    type Establecimiento,
} from '@/features/establecimientos/establecimientos.types';

const TELEFONO_VALIDO = /^[0-9+()\-\s]+$/;

export default function MiEstablecimientoPage() {
    const { cargando, sesion } = useSesion();
    const token = sesion?.token;
    const esProfesional = sesion?.usuario.rol === 'profesional';

    // null = todavía no creó su establecimiento (se muestra el formulario de alta)
    const [establecimiento, setEstablecimiento] = useState<Establecimiento | null>(null);
    const [cargandoDatos, setCargandoDatos] = useState(true);

    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [telefono, setTelefono] = useState('');
    const [direccion, setDireccion] = useState('');

    const [error, setError] = useState<string | null>(null);
    const [exito, setExito] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    const aplicar = useCallback((datos: Establecimiento) => {
        setEstablecimiento(datos);
        setNombre(datos.nombre);
        setDescripcion(datos.descripcion);
        setTelefono(datos.telefono);
        setDireccion(datos.direccion);
    }, []);

    useEffect(() => {
        if (!token || !esProfesional) return;
        obtenerMiEstablecimiento(token)
            .then(aplicar)
            .catch((e) => {
                // 404 = todavía no tiene establecimiento, no es un error
                if (!(e instanceof ApiError && e.status === 404)) {
                    setError(e instanceof ApiError ? e.message : 'No se pudo cargar tu establecimiento');
                }
            })
            .finally(() => setCargandoDatos(false));
    }, [token, esProfesional, aplicar]);

    function validar(): string | null {
        if (!nombre.trim()) return 'El nombre es obligatorio';
        if (!descripcion.trim()) return 'La descripción es obligatoria';
        if (!direccion.trim()) return 'La dirección es obligatoria';
        if (telefono.trim().length < 6) return 'El teléfono es demasiado corto';
        if (!TELEFONO_VALIDO.test(telefono.trim())) {
            return 'El teléfono solo puede tener números, espacios y + - ( )';
        }
        return null;
    }

    async function guardar(evento: FormEvent) {
        evento.preventDefault();
        if (!token) return;

        const problema = validar();
        if (problema) {
            setError(problema);
            setExito(null);
            return;
        }

        const datos = {
            nombre: nombre.trim(),
            descripcion: descripcion.trim(),
            telefono: telefono.trim(),
            direccion: direccion.trim(),
        };

        setEnviando(true);
        setError(null);
        setExito(null);
        try {
            if (establecimiento) {
                aplicar(await editarEstablecimiento(token, establecimiento.id, datos));
                setExito('Cambios guardados');
            } else {
                aplicar(await crearEstablecimiento(token, datos));
                setExito('Establecimiento creado');
            }
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'No se pudo guardar el establecimiento');
        } finally {
            setEnviando(false);
        }
    }

    async function alternarActivo() {
        if (!token || !establecimiento) return;

        setEnviando(true);
        setError(null);
        setExito(null);
        try {
            const actualizado = await cambiarActivoEstablecimiento(
                token,
                establecimiento.id,
                !establecimiento.activo,
            );
            setEstablecimiento(actualizado);
            setExito(actualizado.activo ? 'Establecimiento activado' : 'Establecimiento desactivado');
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'No se pudo cambiar el estado');
        } finally {
            setEnviando(false);
        }
    }

    if (cargando) {
        return (
            <main className="contenedor contenedor--angosto">
                <p className="aviso aviso--info">Cargando…</p>
            </main>
        );
    }

    if (!sesion) {
        return (
            <main className="contenedor contenedor--angosto">
                <p className="aviso aviso--info">
                    Iniciá sesión para administrar tu establecimiento. <Link href="/login">Ingresar</Link>
                </p>
            </main>
        );
    }

    if (!esProfesional) {
        return (
            <main className="contenedor contenedor--angosto">
                <p className="aviso aviso--error">Esta pantalla es solo para cuentas de profesional.</p>
            </main>
        );
    }

    if (cargandoDatos) {
        return (
            <main className="contenedor contenedor--angosto">
                <p className="aviso aviso--info">Cargando…</p>
            </main>
        );
    }

    return (
        <main className="contenedor contenedor--angosto">
            <h1 className="titulo-pagina">
                {establecimiento ? 'Mi establecimiento' : 'Registrar mi establecimiento'}
            </h1>

            {error && <div className="aviso aviso--error">{error}</div>}
            {exito && <div className="aviso aviso--ok">{exito}</div>}

            <form onSubmit={guardar} className="tarjeta">
                <label className="campo">
                    <span className="campo__label">Nombre</span>
                    <input
                        className="campo__input"
                        value={nombre}
                        maxLength={NOMBRE_MAX}
                        onChange={(e) => setNombre(e.target.value)}
                    />
                </label>

                <label className="campo">
                    <span className="campo__label">Descripción</span>
                    <textarea
                        className="campo__input"
                        rows={3}
                        value={descripcion}
                        maxLength={DESCRIPCION_MAX}
                        onChange={(e) => setDescripcion(e.target.value)}
                    />
                </label>

                <label className="campo">
                    <span className="campo__label">Teléfono</span>
                    <input
                        className="campo__input"
                        type="tel"
                        value={telefono}
                        maxLength={TELEFONO_MAX}
                        onChange={(e) => setTelefono(e.target.value)}
                    />
                </label>

                <label className="campo">
                    <span className="campo__label">Dirección</span>
                    <input
                        className="campo__input"
                        value={direccion}
                        maxLength={DIRECCION_MAX}
                        onChange={(e) => setDireccion(e.target.value)}
                    />
                </label>

                <button type="submit" className="boton boton--ancho" disabled={enviando}>
                    {enviando ? 'Guardando…' : establecimiento ? 'Guardar cambios' : 'Crear establecimiento'}
                </button>
            </form>

            {establecimiento && (
                <>
                    <div className="tarjeta">
                        <p>
                            Estado: <strong>{establecimiento.activo ? 'Activo' : 'Desactivado'}</strong>
                        </p>
                        <p className="campo__ayuda">
                            {establecimiento.activo
                                ? 'Se muestra en el listado público y puede recibir reservas.'
                                : 'No se muestra en el listado público ni recibe reservas.'}
                        </p>
                        <button type="button" className="boton" disabled={enviando} onClick={alternarActivo}>
                            {establecimiento.activo ? 'Desactivar' : 'Activar'}
                        </button>
                    </div>

                    <p>
                        <Link href={`/mis-servicios?peluqueriaId=${establecimiento.id}`}>Mis servicios</Link>
                        {' · '}
                        <Link href={`/mis-horarios?peluqueriaId=${establecimiento.id}`}>Mis horarios</Link>
                    </p>
                </>
            )}
        </main>
    );
}