'use client';

import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { cerrarSesion, useSesion } from '@/lib/session';

// Barra superior. Muestra los links según el rol de la sesión.
export function Cabecera() {
  const { sesion } = useSesion();
  const rol = sesion?.usuario.rol;

  return (
    <header className="cabecera">
      <div className="cabecera__interior">
        <Link href="/" className="cabecera__marca">
          <Logo size={28} />
          Turnos Barberías
        </Link>
        <nav className="cabecera__nav">
          <Link href="/peluquerias">Barberías</Link>
          {rol === 'cliente' && <Link href="/mis-turnos">Mis turnos</Link>}
          {rol === 'profesional' && <Link href="/agenda">Agenda</Link>}
          {rol === 'profesional' && <Link href="/mi-establecimiento">Mi establecimiento</Link>}
          {sesion && <Link href="/perfil">Mi perfil</Link>}
        </nav>
        {sesion ? (
          <span className="cabecera__usuario">
            {sesion.usuario.nombre} ·{' '}
            <Link
              href="/"
              onClick={(e) => {
                e.preventDefault();
                cerrarSesion();
                // Recarga completa para que la cabecera lea la sesión vacía
                window.location.href = '/';
              }}
            >
              salir
            </Link>
          </span>
        ) : (
          <span className="cabecera__usuario">
            <Link href="/login">Ingresar</Link> · <Link href="/registro">Registrarse</Link>
          </span>
        )}
      </div>
    </header>
  );
}