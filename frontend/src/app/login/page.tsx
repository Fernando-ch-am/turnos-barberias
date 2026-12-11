'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ApiError } from '@/lib/api';
import { guardarSesion } from '@/lib/session';
import { iniciarSesion } from '@/features/auth/auth.api';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [contrasena, setContrasena] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [enviando, setEnviando] = useState(false);

    async function enviar(evento: FormEvent) {
        evento.preventDefault();

        if (!email.trim() || !contrasena) {
            setError('Completá el email y la contraseña');
            return;
        }

        setEnviando(true);
        setError(null);
        try {
            const { token, usuario } = await iniciarSesion({ email: email.trim(), contrasena });
            guardarSesion(token, { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol });
            // Recarga completa para que la cabecera lea la sesión nueva
            window.location.href = usuario.rol === 'profesional' ? '/agenda' : '/mis-turnos';
        } catch (e) {
            setError(e instanceof ApiError ? e.message : 'No se pudo iniciar sesión');
            setEnviando(false);
        }
    }

    return (
        <main className="contenedor">
            <h1 className="titulo-pagina">Iniciar sesión</h1>

            {error && <div className="aviso aviso--error">{error}</div>}

            <form onSubmit={enviar} className="tarjeta">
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
                        autoComplete="current-password"
                        value={contrasena}
                        onChange={(e) => setContrasena(e.target.value)}
                    />
                </label>

                <button type="submit" className="boton boton--ancho" disabled={enviando}>
                    {enviando ? 'Ingresando…' : 'Ingresar'}
                </button>
            </form>

            <p>
                ¿No tenés cuenta? <Link href="/registro">Registrate</Link>
            </p>
        </main>
    );
}