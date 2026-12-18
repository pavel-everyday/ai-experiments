import { Hono } from 'hono';
import { healthCheckService } from '../../application/healthCheckService.mjs';

// ─── PRESENTATION: HEALTH CHECK ROUTES ────────────────────────
export const healthCheckRoutes = new Hono();

healthCheckRoutes.get('/ping', (c) => c.json(healthCheckService.getStatus()));
healthCheckRoutes.get('/health', (c) => c.json(healthCheckService.getHealth()));
