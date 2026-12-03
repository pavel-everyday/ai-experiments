import { env } from './config/env.mjs';
import { httpServer } from './presentation/http-server/httpServer.mjs';

// Загружаем .env в process.env (встроено в Node 20.12+)
process.loadEnvFile(new URL('.env', import.meta.url));

env.checkRequired();
httpServer.start();
