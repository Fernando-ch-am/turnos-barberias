'use client';

import Link from 'next/link';
import { Logo } from '@/components/ui/Logo';
import { useSesion } from '@/lib/session';

// Portada: presenta la app y ofrece los accesos según el rol de la sesión.
export default function HomePage() {
  const { cargando, sesion } = useSesion();
  const rol = sesion?.usuario.rol;

  return (
    <main className="contenedor">
      <section className="hero">
        <Logo size={72} />
        <h1 className="hero__titulo">
          Tu turno en la barbería, <em>sin vueltas</em>
        </h1>
        <p className="hero__texto">
          Reservá en barberías y peluquerías de tu ciudad, o gestioná la agenda de tu local desde un solo lugar.
        </p>

        {!cargando && !sesion && (
          <div className="hero__acciones">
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
        )}

        {rol === 'cliente' && (
          <div className="hero__acciones">
            <Link href="/peluquerias" className="boton">
              Reservar un turno
            </Link>
            <Link href="/mis-turnos" className="boton boton--secundario">
              Mis turnos
            </Link>
          </div>
        )}

        {rol === 'profesional' && (
          <div className="hero__acciones">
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
        )}
      </section>

      <section className="seccion">
        <h2 className="seccion__titulo">Cómo funciona</h2>
        <div className="rejilla">
          <article className="tarjeta">
            <span className="paso__numero">1</span>
            <h3 className="tarjeta__titulo">Elegí una barbería</h3>
            <p>Mirá los locales, sus servicios y las reseñas de otros clientes.</p>
          </article>
          <article className="tarjeta">
            <span className="paso__numero">2</span>
            <h3 className="tarjeta__titulo">Reservá tu horario</h3>
            <p>Seleccioná el servicio, el día y un horario libre. No se pueden superponer turnos.</p>
          </article>
          <article className="tarjeta">
            <span className="paso__numero">3</span>
            <h3 className="tarjeta__titulo">Asistí y opiná</h3>
            <p>Después de tu turno podés dejar una reseña para ayudar a otros.</p>
          </article>
        </div>
      </section>

      <section className="seccion">
        <h2 className="seccion__titulo">Para cada tipo de cuenta</h2>
        <div className="rejilla">
          <article className="tarjeta">
            <h3 className="tarjeta__titulo">Clientes</h3>
            <ul className="lista-simple">
              <li>Reservá y cancelá tus turnos</li>
              <li>Consultá tu historial</li>
              <li>Dejá reseñas</li>
            </ul>
          </article>
          <article className="tarjeta">
            <h3 className="tarjeta__titulo">Profesionales</h3>
            <ul className="lista-simple">
              <li>Publicá tu barbería y tus servicios</li>
              <li>Definí tus horarios de atención</li>
              <li>Gestioná tu agenda de turnos</li>
            </ul>
          </article>
        </div>
      </section>
    </main>
  );
}
