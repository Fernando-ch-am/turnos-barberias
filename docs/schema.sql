-- Turnos Barberías — esquema de la base de datos (PostgreSQL / Supabase)
-- Refleja el estado final tras las migraciones 001 a 004 (docs/migraciones).
-- En una base vacía alcanza con ejecutar este archivo completo.

BEGIN;

CREATE TABLE public.usuario (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  email character varying NOT NULL UNIQUE,
  nombre character varying NOT NULL,
  contrasena character varying NOT NULL,
  rol character varying NOT NULL
    CONSTRAINT usuario_rol_valido CHECK (rol IN ('cliente', 'profesional')),
  CONSTRAINT usuario_pkey PRIMARY KEY (id)
);

CREATE TABLE public.peluqueria (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  nombre_p character varying NOT NULL,
  descripcion character varying NOT NULL,
  telefono character varying NOT NULL,
  direccion character varying NOT NULL,
  usuario_id integer,
  activo boolean NOT NULL DEFAULT true,
  CONSTRAINT peluqueria_pkey PRIMARY KEY (id),
  CONSTRAINT fk_peluqueria_usuario FOREIGN KEY (usuario_id) REFERENCES public.usuario(id)
);

CREATE TABLE public.servicio (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  nombre character varying,
  descripcion character varying,
  precio double precision CONSTRAINT servicio_precio_positivo CHECK (precio > 0),
  duracion integer CONSTRAINT servicio_duracion_positiva CHECK (duracion > 0),
  activo boolean DEFAULT true,
  peluqueria_id integer,
  CONSTRAINT servicio_pkey PRIMARY KEY (id),
  CONSTRAINT fk_servicio_peluqueria FOREIGN KEY (peluqueria_id) REFERENCES public.peluqueria(id)
);

CREATE TABLE public.horario (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  peluqueria_id integer,
  dia integer CONSTRAINT horario_dia_valido CHECK (dia BETWEEN 1 AND 7),
  horario_inicio time without time zone,
  horario_fin time without time zone,
  CONSTRAINT horario_pkey PRIMARY KEY (id),
  CONSTRAINT fk_horario_peluqueria FOREIGN KEY (peluqueria_id) REFERENCES public.peluqueria(id),
  CONSTRAINT horario_inicio_antes_de_fin CHECK (horario_inicio < horario_fin)
);

CREATE TABLE public.turno (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  fecha date,
  horario_inicio time without time zone,
  horario_fin time without time zone,
  estado character varying
    CONSTRAINT turno_estado_valido CHECK (estado IN ('pendiente', 'confirmado', 'cancelado', 'completado')),
  usuario_id integer,
  peluqueria_id integer,
  servicio_id integer,
  CONSTRAINT turno_pkey PRIMARY KEY (id),
  CONSTRAINT fk_turno_servicio FOREIGN KEY (servicio_id) REFERENCES public.servicio(id),
  CONSTRAINT fk_turno_usuario FOREIGN KEY (usuario_id) REFERENCES public.usuario(id),
  CONSTRAINT fk_turno_peluqueria FOREIGN KEY (peluqueria_id) REFERENCES public.peluqueria(id),
  CONSTRAINT turno_horario_valido CHECK (horario_inicio < horario_fin)
);

CREATE TABLE public.resena (
  id integer GENERATED ALWAYS AS IDENTITY NOT NULL,
  turno_id integer,
  calificacion integer CONSTRAINT resena_calificacion_valida CHECK (calificacion BETWEEN 1 AND 5),
  comentario character varying,
  CONSTRAINT resena_pkey PRIMARY KEY (id),
  CONSTRAINT fk_resena_turno FOREIGN KEY (turno_id) REFERENCES public.turno(id)
);

-- Índices
CREATE UNIQUE INDEX ux_peluqueria_usuario ON public.peluqueria (usuario_id);
CREATE UNIQUE INDEX ux_resena_turno ON public.resena (turno_id);
CREATE INDEX ix_turno_peluqueria_fecha ON public.turno (peluqueria_id, fecha);
-- Respaldo contra doble reserva con el mismo inicio; el solapamiento real
-- lo controla el service con pg_advisory_xact_lock.
CREATE UNIQUE INDEX ux_turno_peluqueria_inicio
  ON public.turno (peluqueria_id, fecha, horario_inicio)
  WHERE estado <> 'cancelado';

COMMIT;
