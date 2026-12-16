import { rateLimit } from 'express-rate-limit';

// Mismo formato de error que el resto de la API: { error: { message } }
function limitador(opciones: { windowMs: number; limit: number; mensaje: string; soloFallidos?: boolean }) {
  return rateLimit({
    windowMs: opciones.windowMs,
    limit: opciones.limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skipSuccessfulRequests: opciones.soloFallidos ?? false,
    handler: (_req, res) => {
      res.status(429).json({ error: { message: opciones.mensaje } });
    },
  });
}

// Login: 10 intentos fallidos cada 15 minutos por IP (los exitosos no cuentan).
export const loginLimiter = limitador({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  soloFallidos: true,
  mensaje: 'Demasiados intentos de inicio de sesión. Probá de nuevo en 15 minutos.',
});

// Registro: 5 cuentas por hora por IP.
export const registroLimiter = limitador({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  mensaje: 'Demasiados registros desde esta conexión. Probá de nuevo más tarde.',
});
