import { existsSync } from 'node:fs';
import { env } from './config/env.mjs';
import { httpServer } from './presentation/http-server/httpServer.mjs';

// Загружаем .env в process.env (встроено в Node 20.12+). Необязателен: секреты могут быть в token.mjs
const envFile = new URL('.env', import.meta.url);
if (existsSync(envFile)) process.loadEnvFile(envFile);

env.checkRequired();
httpServer.start();
