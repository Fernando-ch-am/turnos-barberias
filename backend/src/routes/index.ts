import { Router } from 'express';
import { pool } from '../config/db';
import { horariosRouter } from '../modules/horarios/routes/horarios.routes';
import { resenasRouter } from '../modules/resenas/routes/resenas.routes';
import { turnosRouter } from '../modules/turnos/routes/turnos.routes';
import { serviciosRouter } from '../modules/servicios/routes/servicios.routes';
import { authRouter } from '../modules/auth/routes/auth.routes';
import { usuariosRouter } from '../modules/usuarios/routes/usuarios.routes';
import { establecimientosRouter } from '../modules/establecimientos/routes/establecimientos.routes';


export const apiRouter = Router();

apiRouter.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Verifica la conexión con PostgreSQL (Supabase).
apiRouter.get('/health/db', async (_req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok' });
});

// Cada módulo monta su router acá. Ejemplo:
//   import { serviciosRouter } from '../modules/servicios/routes/servicios.routes';
//   apiRouter.use('/servicios', serviciosRouter);
apiRouter.use('/horarios', horariosRouter);
apiRouter.use('/turnos', turnosRouter);
apiRouter.use('/resenas', resenasRouter);
apiRouter.use('/servicios', serviciosRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/usuarios', usuariosRouter);
apiRouter.use('/establecimientos', establecimientosRouter);