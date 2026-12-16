'use client';

import Link from 'next/link';
import { useSesion } from '@/lib/session';

// Portada: explica qué es la app y ofrece los accesos según el rol de la sesión.
export default function HomePage() {
  const { cargando, sesion } = useSesion();
  const rol = sesion?.usuario.rol;

  return (
    <main className="contenedor">
      <h1 className="titulo-pagina">Turnos Barberías</h1>
      <p className="subtitulo-pagina">
        Reservá tu turno en barberías y peluquerías, o gestioná la agenda de tu local.
      </p>

      <section className="tarjeta">
        {!cargando && !sesion && (
          <>
            <h2 className="tarjeta__titulo">Empezá ahora</h2>
            <p>Creá una cuenta como cliente para reservar, o como profesional para publicar tu local.</p>
            <div className="tarjeta__acciones">
              <Link href="/registro" className="boton">
                Crear cuenta
              </Link>
              <Link href="/login" className="boton boton--secundario">
                Iniciar sesión
              </Link>
              <Link href="/peluquerias" className="boton boton--secundario">
                Ver barberías
              </Link>
            </div>
          </>
        )}

        {rol === 'cliente' && (
          <>
            <h2 className="tarjeta__titulo">Hola, {sesion?.usuario.nombre}</h2>
            <p>Elegí una barbería y reservá tu turno, o revisá los que ya tenés.</p>
            <div className="tarjeta__acciones">
              <Link href="/peluquerias" className="boton">
                Reservar un turno
              </Link>
              <Link href="/mis-turnos" className="boton boton--secundario">
                Mis turnos
              </Link>
            </div>
          </>
        )}

        {rol === 'profesional' && (
          <>
            <h2 className="tarjeta__titulo">Hola, {sesion?.usuario.nombre}</h2>
            <p>Administrá tu local: agenda, servicios y horarios de atención.</p>
            <div className="tarjeta__acciones">
              <Link href="/agenda" className="boton">
                Ver agenda
              </Link>
              <Link href="/mi-establecimiento" className="boton boton--secundario">
                Mi establecimiento
              </Link>
              <Link href="/mis-servicios" className="boton boton--secundario">
                Servicios
              </Link>
              <Link href="/mis-horarios" className="boton boton--secundario">
                Horarios
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}
