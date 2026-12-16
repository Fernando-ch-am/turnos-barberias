'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ApiError } from '@/lib/api';
import { guardarSesion, useSesion } from '@/lib/session';
import { editarPerfil, obtenerPerfil } from '@/features/usuarios/usuarios.api';
import type { Perfil } from '@/features/usuarios/usuarios.types';

export default function PerfilPage() {
    const { cargando, sesion } = useSesion();
    const token = sesion?.token;

    const [perfil, setPerfil] = useState<Perfil | null>(null);
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [exito, setExito] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    useEffect(() => {
        if (!token) return;
        obtenerPerfil(token)
            .then((datos) => {
                setPerfil(datos);
                setNombre(datos.nombre);
                setEmail(datos.email);
            })
            .catch((e) =>
                setError(e instanceof ApiError ? e.message : 'No se pudo cargar el perfil'),
            );
    }, [token]);

    async function guardar(evento: FormEvent) {
        evento.preventDefault();
        if (!token || !perfil) return;

        if (!nombre.trim()) {
            setError('El nombre es obligatorio');
            return;
        }
        if (!email.trim()) {
            setError('El email es obligatorio');
            return;
        }

        setEnviando(true);
        setError(null);
        setExito(null);
        try {
            const actualizado = await editarPerfil(token, {
                nombre: nombre.trim(),
                email: email.trim(),
            });
            setPerfil(actualizado);
            setNombre(actualizado.nombre);
            setEmail(actualizado.email);
            // Mantiene la sesión guardada al día con el nombre nuevo
            guardarSesion(token, {
                id: actualizado.id,
                nombre: actualizado.nombre,
                rol: actualizado.rol,
            });
            setExito('Perfil actualizado');
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'No se pudo guardar el perfil');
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
                    Iniciá sesión para ver tu perfil. <Link href="/login">Ingresar</Link>
                </p>
            </main>
        );
    }

    return (
        <main className="contenedor contenedor--angosto">
            <h1 className="titulo-pagina">Mi perfil</h1>

            {error && <div className="aviso aviso--error">{error}</div>}
            {exito && <div className="aviso aviso--ok">{exito}</div>}
            {perfil && (
                <form onSubmit={guardar} className="tarjeta">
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
                        <span className="campo__label">Email</span>
                        <input
                            className="campo__input"
                            type="email"
                            value={email}
                            maxLength={45}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </label>

                    <p className="campo__ayuda">
                        Tipo de cuenta: {perfil.rol === 'profesional' ? 'Profesional' : 'Cliente'}
                    </p>

                    <button type="submit" className="boton boton--ancho" disabled={enviando}>
                        {enviando ? 'Guardando…' : 'Guardar cambios'}
                    </button>
                </form>
            )}
        </main>
    );
}