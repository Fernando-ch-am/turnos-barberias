'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ApiError } from '@/lib/api';
import { guardarSesion, type Rol } from '@/lib/session';
import { registrar } from '@/features/auth/auth.api';
import { CONTRASENA_MIN } from '@/features/auth/auth.types';

export default function RegistroPage() {
    const [nombre, setNombre] = useState('');
    const [email, setEmail] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [rol, setRol] = useState<Rol>('cliente');
    const [error, setError] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    async function enviar(evento: FormEvent) {
        evento.preventDefault();

        if (!nombre.trim()) {
            setError('El nombre es obligatorio');
            return;
        }
        if (!email.trim()) {
            setError('El email es obligatorio');
            return;
        }
        if (contrasena.length < CONTRASENA_MIN) {
            setError(`La contraseña tiene que tener al menos ${CONTRASENA_MIN} caracteres`);
            return;
        }

        setEnviando(true);
        setError(null);
        try {
            const { token, usuario } = await registrar({
                nombre: nombre.trim(),
                email: email.trim(),
                contrasena,
                rol,
            });
            guardarSesion(token, { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol });
            // Un profesional primero tiene que dar de alta su establecimiento
            window.location.href = usuario.rol === 'profesional' ? '/agenda' : '/mis-turnos';
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'No se pudo crear la cuenta');
            setEnviando(false);
        }
    }

    return (
        <main className="contenedor contenedor--angosto">
            <h1 className="titulo-pagina">Crear cuenta</h1>

            {error && <div className="aviso aviso--error">{error}</div>}

            <form onSubmit={enviar} className="tarjeta">
                <label className="campo">
                    <span className="campo__label">Nombre</span>
                    <input
                        className="campo__input"
                        autoComplete="name"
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
                        autoComplete="email"
                        value={email}
                        maxLength={45}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </label>

                <label className="campo">
                    <span className="campo__label">Contraseña</span>
                    <input
                        className="campo__input"
                        type="password"
                        autoComplete="new-password"
                        value={contrasena}
                        maxLength={72}
                        onChange={(e) => setContrasena(e.target.value)}
                    />
                    <span className="campo__ayuda">Mínimo {CONTRASENA_MIN} caracteres.</span>
                </label>

                <label className="campo">
                    <span className="campo__label">Tipo de cuenta</span>
                    <select
                        className="campo__input"
                        value={rol}
                        onChange={(e) => setRol(e.target.value as Rol)}
                    >
                        <option value="cliente">Cliente (quiero reservar turnos)</option>
                        <option value="profesional">Profesional (tengo una barbería)</option>
                    </select>
                </label>

                <button type="submit" className="boton boton--ancho" disabled={enviando}>
                    {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
                </button>
            </form>

            <p>
                ¿Ya tenés cuenta? <Link href="/login">Iniciá sesión</Link>
            </p>
        </main>
    );
}